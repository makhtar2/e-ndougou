import 'server-only';
import { createHash } from 'node:crypto';
import { Pool } from '@neondatabase/serverless';

const dbUrl = () => process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.POSTGRES_URL;

/** Messages entre deux profils, dans la base partagée : un message écrit sur un téléphone arrive sur l'autre. */
export const messagerieDisponible = () => Boolean(dbUrl());

let reserve: Pool | null = null;
const pool = () => (reserve ??= new Pool({ connectionString: dbUrl(), max: 3 }));
let pret: Promise<void> | null = null;

async function preparer() {
  pret ??= (async () => {
    const q = pool();
    await q.query(`create table if not exists walo_messages (
      id text primary key, conv_id text not null, de text not null, a text not null, texte text not null,
      lot jsonb, created_at timestamptz not null default now(), lu_a timestamptz)`);
    await q.query('create index if not exists walo_messages_conv on walo_messages (conv_id, created_at)');
    await q.query('create index if not exists walo_messages_dest on walo_messages (a, lu_a)');
  })().catch((e) => {
    pret = null;
    throw e;
  });
  await pret;
}

export const convId = (x: string, y: string) => [x, y].sort().join('__');

export interface Msg {
  id: string;
  de: string;
  a: string;
  texte: string;
  lot: { id: string; titre: string; prix: number; unite: string; image?: string } | null;
  date: string;
  lu: boolean;
}

const hacher = (j: string) => createHash('sha256').update(j).digest('hex');

/** Un profil créé sur un appareil est protégé par son jeton ; les profils de démonstration restent ouverts. */
export async function jetonValide(profil: string, jeton: string | null): Promise<boolean> {
  await preparer();
  const { rows } = await pool().query('select hash from walo_secrets where profil_id = $1', [profil]).catch(() => ({ rows: [] as { hash: string }[] }));
  if (!rows[0]) return true;
  return Boolean(jeton) && hacher(jeton as string) === rows[0].hash;
}

export async function profilExiste(id: string): Promise<boolean> {
  const { rows } = await pool().query('select 1 from walo_profils where id = $1', [id]).catch(() => ({ rows: [] }));
  return rows.length > 0;
}

const versMsg = (r: Record<string, unknown>): Msg => ({
  id: r.id as string,
  de: r.de as string,
  a: r.a as string,
  texte: r.texte as string,
  lot: (r.lot as Msg['lot']) ?? null,
  date: new Date(r.created_at as string).toISOString(),
  lu: r.lu_a !== null,
});

export async function conversations(profil: string) {
  await preparer();
  const { rows } = await pool().query(
    `select distinct on (conv_id) *, (select count(*) from walo_messages m2 where m2.conv_id = m.conv_id and m2.a = $1 and m2.lu_a is null) as non_lus
     from walo_messages m where de = $1 or a = $1 order by conv_id, created_at desc`,
    [profil]
  );
  return rows
    .map((r) => ({ autre: (r.de === profil ? r.a : r.de) as string, dernier: versMsg(r), nonLus: Number(r.non_lus) }))
    .sort((x, y) => y.dernier.date.localeCompare(x.dernier.date));
}

export async function nonLus(profil: string): Promise<number> {
  await preparer();
  const { rows } = await pool().query('select count(*)::int as n from walo_messages where a = $1 and lu_a is null', [profil]);
  return rows[0].n;
}

export async function fil(profil: string, autre: string, apres?: string | null): Promise<Msg[]> {
  await preparer();
  const { rows } = await pool().query(
    `select * from (select * from walo_messages where conv_id = $1 and ($2::timestamptz is null or created_at > $2::timestamptz or lu_a > $2::timestamptz) order by created_at desc limit 200) t order by created_at asc`,
    [convId(profil, autre), apres ?? null]
  );
  return rows.map(versMsg);
}

export async function envoyerMessage(m: { id: string; de: string; a: string; texte: string; lot: Msg['lot'] }): Promise<Msg> {
  await preparer();
  const { rows } = await pool().query(
    `insert into walo_messages (id, conv_id, de, a, texte, lot) values ($1, $2, $3, $4, $5, $6)
     on conflict (id) do update set id = excluded.id returning *`,
    [m.id, convId(m.de, m.a), m.de, m.a, m.texte, m.lot ? JSON.stringify(m.lot) : null]
  );
  return versMsg(rows[0]);
}

export async function marquerLu(profil: string, autre: string) {
  await preparer();
  await pool().query('update walo_messages set lu_a = now() where conv_id = $1 and a = $2 and lu_a is null', [convId(profil, autre), profil]);
}
