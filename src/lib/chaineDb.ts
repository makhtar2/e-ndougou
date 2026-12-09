import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { Pool, PoolClient, neon } from '@neondatabase/serverless';
import { ChaineState, SEED } from '@/data/chaine';
import { ActionChaine, Resultat, executer } from '@/data/chaineReducer';
import { notificationsPour } from '@/lib/push';

/** Base partagée (Neon). On n'utilise QUE DATABASE_URL : jamais les variables d'un autre projet. */
export const baseDisponible = () => Boolean(process.env.DATABASE_URL);

type Etat = Pick<ChaineState, 'profils' | 'lots' | 'commandes'>;
const TABLES = { profils: 'walo_profils', lots: 'walo_lots', commandes: 'walo_commandes' } as const;
const CLE_VERROU = 782_114;
const hacher = (jeton: string) => createHash('sha256').update(jeton).digest('hex');

/* ───────────────────────── Connexion ───────────────────────── */

// Une seule réserve de connexions par instance : évite de rouvrir une connexion à chaque requête
let reserve: Pool | null = null;
const pool = () => (reserve ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3 }));

let schemaPret: Promise<void> | null = null;
async function preparer(c: PoolClient) {
  if (!schemaPret) {
    schemaPret = (async () => {
      for (const t of Object.values(TABLES)) {
        await c.query(`create table if not exists ${t} (id text primary key, data jsonb not null, updated_at timestamptz not null default now())`);
      }
      await c.query('create table if not exists walo_actions (uid text primary key, created_at timestamptz not null default now())');
      await c.query('create table if not exists walo_secrets (profil_id text primary key, hash text not null, created_at timestamptz not null default now())');
    })().catch((e) => {
      schemaPret = null;
      throw e;
    });
  }
  await schemaPret;
}

/** Transaction sérialisée (un seul écrivain à la fois) : jamais de stock vendu deux fois. 3 essais si la connexion lâche. */
async function transaction<T>(f: (c: PoolClient) => Promise<T>): Promise<T> {
  let derniere: unknown;
  for (let essai = 0; essai < 3; essai++) {
    const c = await pool().connect().catch((e) => {
      derniere = e;
      return null;
    });
    if (!c) {
      await new Promise((r) => setTimeout(r, 250 * (essai + 1)));
      continue;
    }
    let casse = false;
    try {
      await preparer(c);
      await c.query(`begin; select pg_advisory_xact_lock(${CLE_VERROU})`);
      const r = await f(c);
      await c.query('commit');
      return r;
    } catch (e) {
      derniere = e;
      casse = true;
      await c.query('rollback').catch(() => {});
      await new Promise((r) => setTimeout(r, 250 * (essai + 1)));
    } finally {
      c.release(casse);
    }
  }
  throw derniere;
}

/* ───────────────────────── Lecture ───────────────────────── */

// Une seule requête ramène tout : état, jeton du profil, doublon éventuel
const LECTURE = `select
  (select coalesce(jsonb_agg(data order by data->>'createdAt', id), '[]'::jsonb) from walo_profils) as profils,
  (select coalesce(jsonb_agg(data order by data->>'createdAt' desc, id), '[]'::jsonb) from walo_lots) as lots,
  (select coalesce(jsonb_agg(data order by data->>'createdAt' desc, id), '[]'::jsonb) from walo_commandes) as commandes`;

const LECTURE_ACTEUR = `${LECTURE},
  (select hash from walo_secrets where profil_id = $1) as hash,
  exists (select 1 from walo_actions where uid = $2) as doublon`;

async function inserer(c: PoolClient, table: string, lignes: unknown[]) {
  if (lignes.length === 0) return;
  await c.query(
    `insert into ${table} (id, data) select e->>'id', e from jsonb_array_elements($1::jsonb) e
     on conflict (id) do update set data = excluded.data, updated_at = now()`,
    [JSON.stringify(lignes)]
  );
}

async function amorcer(c: PoolClient) {
  await inserer(c, TABLES.profils, SEED.profils);
  await inserer(c, TABLES.lots, SEED.lots);
  await inserer(c, TABLES.commandes, SEED.commandes);
}

interface Lecture {
  etat: Etat;
  hash: string | null;
  doublon: boolean;
}
async function lireTout(c: PoolClient, acteurId: string | null, uid: string | null): Promise<Lecture> {
  let { rows } = await c.query(LECTURE_ACTEUR, [acteurId, uid]);
  if (rows[0].profils.length === 0) {
    // Base vide : premier démarrage, on installe les données de démonstration
    await amorcer(c);
    ({ rows } = await c.query(LECTURE_ACTEUR, [acteurId, uid]));
  }
  const r = rows[0];
  return { etat: { profils: r.profils, lots: r.lots, commandes: r.commandes }, hash: r.hash ?? null, doublon: Boolean(r.doublon) };
}

export async function lireEtat(): Promise<Etat> {
  // Lecture simple par HTTP (sans connexion persistante)
  try {
    const sql = neon(process.env.DATABASE_URL as string);
    const [r] = await sql.query(LECTURE);
    if (r.profils.length > 0) return { profils: r.profils, lots: r.lots, commandes: r.commandes };
  } catch {
    /* tables absentes : on passe par la transaction qui crée et amorce */
  }
  return transaction(async (c) => (await lireTout(c, null, null)).etat);
}

/* ───────────────────────── Écriture ───────────────────────── */

const ECRITURE = `with
  p as (insert into walo_profils (id, data) select e->>'id', e from jsonb_array_elements($1::jsonb) e on conflict (id) do update set data = excluded.data, updated_at = now() returning 1),
  l as (insert into walo_lots (id, data) select e->>'id', e from jsonb_array_elements($2::jsonb) e on conflict (id) do update set data = excluded.data, updated_at = now() returning 1),
  m as (insert into walo_commandes (id, data) select e->>'id', e from jsonb_array_elements($3::jsonb) e on conflict (id) do update set data = excluded.data, updated_at = now() returning 1),
  a as (insert into walo_actions (uid) select $4::text where $4::text is not null on conflict do nothing returning 1),
  s as (insert into walo_secrets (profil_id, hash) select $5::text, $6::text where $5::text is not null on conflict do nothing returning 1)
  select 1`;

export async function appliquer(
  action: ActionChaine,
  acteurId: string | null,
  jeton: string | null,
  uid: string | null = null
): Promise<{ resultat: Resultat; etat: Etat; jeton?: string; notifications?: ReturnType<typeof notificationsPour> }> {
  return transaction(async (c) => {
    const { etat: avant, hash, doublon } = await lireTout(c, acteurId, uid);

    // Un profil créé sur un appareil est lié à un jeton secret : personne d'autre ne peut agir en son nom.
    // (Les profils de démonstration n'ont pas de jeton : ils restent ouverts.)
    if (acteurId && hash && (!jeton || hacher(jeton) !== hash)) {
      return { resultat: { ok: false, erreur: 'Session invalide sur cet appareil : reconnectez-vous.' } as Resultat, etat: avant };
    }

    // Même action reçue deux fois (réponse perdue, page quittée, nouvel envoi) : on ne la rejoue pas
    if (doublon) return { resultat: { ok: true } as Resultat, etat: avant };

    const { state, resultat } = executer({ ...avant, sessionId: acteurId }, action, acteurId);
    if (!resultat.ok) return { resultat, etat: avant };

    const modifies = (cle: 'profils' | 'lots' | 'commandes') => {
      const anciens = new Map((avant[cle] as { id: string }[]).map((e) => [e.id, JSON.stringify(e)]));
      return (state[cle] as { id: string }[]).filter((e) => anciens.get(e.id) !== JSON.stringify(e));
    };

    // Nouveau profil créé par la personne elle-même : on lui remet son jeton
    let nouveauJeton: string | undefined;
    if (action.type === 'creerProfil' && !action.input.creePar && resultat.id === action.id) nouveauJeton = randomBytes(24).toString('hex');

    await c.query(ECRITURE, [
      JSON.stringify(modifies('profils')),
      JSON.stringify(modifies('lots')),
      JSON.stringify(modifies('commandes')),
      uid,
      nouveauJeton ? action.type === 'creerProfil' && action.id : null,
      nouveauJeton ? hacher(nouveauJeton) : null,
    ]);

    const etat: Etat = { profils: state.profils, lots: state.lots, commandes: state.commandes };
    return { resultat, etat, jeton: nouveauJeton, notifications: notificationsPour(action, { ...avant, sessionId: null }, { ...state, sessionId: null }) };
  });
}

export async function reinitialiser(): Promise<Etat> {
  return transaction(async (c) => {
    for (const t of Object.values(TABLES)) await c.query(`delete from ${t}`);
    await c.query('delete from walo_secrets');
    await c.query('delete from walo_actions');
    await c.query('create table if not exists walo_messages (id text primary key, conv_id text not null, de text not null, a text not null, texte text not null, lot jsonb, created_at timestamptz not null default now(), lu_a timestamptz)');
    await c.query('delete from walo_messages');
    await amorcer(c);
    return (await lireTout(c, null, null)).etat;
  });
}
