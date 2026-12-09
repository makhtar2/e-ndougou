import 'server-only';
import webpush from 'web-push';
import { Pool } from '@neondatabase/serverless';
import { ChaineState } from '@/data/chaine';
import { ActionChaine } from '@/data/chaineReducer';
import { SITE } from '@/data/site';

const configure = () => {
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails(`mailto:${SITE.email}`, pub, priv);
  return true;
};

export const cleVapid = () => process.env.VAPID_PUBLIC_KEY ?? null;
export const pushDisponible = () => Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.DATABASE_URL);

async function avecPool<T>(f: (q: Pool['query']) => Promise<T>): Promise<T> {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    await pool.query('create table if not exists walo_push (endpoint text primary key, profil_id text not null, sub jsonb not null, created_at timestamptz not null default now())');
    return await f(pool.query.bind(pool) as Pool['query']);
  } finally {
    await pool.end();
  }
}

export async function abonner(profilId: string, sub: webpush.PushSubscription) {
  await avecPool((q) =>
    q('insert into walo_push (endpoint, profil_id, sub) values ($1, $2, $3) on conflict (endpoint) do update set profil_id = excluded.profil_id, sub = excluded.sub', [sub.endpoint, profilId, JSON.stringify(sub)])
  );
}

export async function desabonner(endpoint: string) {
  await avecPool((q) => q('delete from walo_push where endpoint = $1', [endpoint]));
}

export interface Notif {
  titre: string;
  texte: string;
  url: string;
}

/** Qui doit être prévenu, et de quoi, après une action réussie. */
export function notificationsPour(action: ActionChaine, avant: ChaineState, apres: ChaineState): { profilId: string; notif: Notif }[] {
  const sorties: { profilId: string; notif: Notif }[] = [];
  const cmd = 'cmdId' in action ? apres.commandes.find((c) => c.id === action.cmdId) : action.type === 'commander' ? apres.commandes.find((c) => c.id === action.id) : undefined;
  if (!cmd) return sorties;
  const lot = apres.lots.find((l) => l.id === cmd.lotId);
  const produit = lot?.produit.split(' ').slice(0, 4).join(' ') ?? 'votre lot';
  const nom = (id?: string) => {
    const p = apres.profils.find((x) => x.id === id);
    return p?.organisation || p?.nom || 'Un acteur';
  };
  const url = '/espace';
  const pousser = (profilId: string | undefined, titre: string, texte: string) => profilId && sorties.push({ profilId, notif: { titre, texte, url } });

  switch (action.type) {
    case 'commander':
      pousser(cmd.vendeurId, 'Nouvelle commande', `${nom(cmd.acheteurId)} commande ${cmd.unites} × ${lot?.unite} de ${produit}. À confirmer.`);
      break;
    case 'confirmer':
      pousser(cmd.acheteurId, 'Commande prête', `${nom(cmd.vendeurId)} a confirmé votre commande de ${produit}. Retrait : ${cmd.retrait}.`);
      break;
    case 'refuser':
      pousser(cmd.acheteurId, 'Commande refusée', `${nom(cmd.vendeurId)} ne peut pas honorer cette commande. Vous êtes remboursé.`);
      break;
    case 'annuler':
      pousser(cmd.vendeurId, 'Commande annulée', `${nom(cmd.acheteurId)} a annulé sa commande de ${produit}.`);
      break;
    case 'retirer':
      pousser(cmd.vendeurId, 'Paiement libéré', `Retrait confirmé : ${(cmd.sousTotal - cmd.commission).toLocaleString('fr-FR')} FCFA vous reviennent.`);
      break;
    case 'noter':
      pousser(cmd.vendeurId, 'Nouvel avis', `${nom(cmd.acheteurId)} vous donne ${cmd.avis?.note ?? ''}/5 pour ${produit}.`);
      break;
  }
  void avant;
  return sorties;
}

export async function envoyer(cibles: { profilId: string; notif: Notif }[]) {
  if (cibles.length === 0 || !configure()) return;
  await avecPool(async (q) => {
    const ids = [...new Set(cibles.map((c) => c.profilId))];
    const { rows } = await q('select endpoint, profil_id, sub from walo_push where profil_id = any($1)', [ids]);
    await Promise.all(
      rows.map(async (r) => {
        for (const c of cibles.filter((x) => x.profilId === r.profil_id)) {
          try {
            await webpush.sendNotification(r.sub, JSON.stringify(c.notif), { TTL: 3600, urgency: 'high' });
          } catch (e) {
            const code = (e as { statusCode?: number }).statusCode;
            if (code === 404 || code === 410) await q('delete from walo_push where endpoint = $1', [r.endpoint]);
          }
        }
      })
    );
  });
}
