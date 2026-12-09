import { NextResponse, after } from 'next/server';
import { envoyer, pushDisponible } from '@/lib/push';
import { ActionChaine, TYPES_ACTION } from '@/data/chaineReducer';
import { appliquer, baseDisponible, lireEtat, reinitialiser } from '@/lib/chaineDb';

export const dynamic = 'force-dynamic';
export const maxDuration = 20;

const PAS_DE_BASE = NextResponse.json({ error: 'no-db' }, { status: 503 });

// Limitation simple par adresse IP (par instance serveur) : 90 écritures par minute
const compteurs = new Map<string, { n: number; fin: number }>();
function trop(request: Request): boolean {
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const now = Date.now();
  const c = compteurs.get(ip);
  if (!c || c.fin < now) {
    compteurs.set(ip, { n: 1, fin: now + 60_000 });
    if (compteurs.size > 5000) compteurs.clear();
    return false;
  }
  return ++c.n > 90;
}

/** État partagé de la marketplace (profils, lots, commandes). */
export async function GET() {
  if (!baseDisponible()) return PAS_DE_BASE.clone();
  try {
    return NextResponse.json({ etat: await lireEtat() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[chaine] lecture', e);
    return NextResponse.json({ error: 'db-error' }, { status: 502 });
  }
}

/** Applique une action métier de façon atomique et renvoie l'état qui fait foi. */
export async function POST(request: Request) {
  if (!baseDisponible()) return PAS_DE_BASE.clone();
  if (trop(request)) return NextResponse.json({ error: 'rate-limit' }, { status: 429 });
  const brut = await request.text();
  if (brut.length > 20_000) return NextResponse.json({ error: 'too-large' }, { status: 413 });
  let body: { action?: ActionChaine; acteurId?: string | null; reinit?: boolean; uid?: string } | null = null;
  try {
    body = JSON.parse(brut);
  } catch {
    /* corps invalide */
  }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'bad-request' }, { status: 400 });
  try {
    if (body.reinit) return NextResponse.json({ etat: await reinitialiser() });
    if (!body.action || !TYPES_ACTION.includes(body.action.type)) return NextResponse.json({ error: 'bad-action' }, { status: 400 });
    const { notifications, ...reponse } = await appliquer(body.action, typeof body.acteurId === 'string' ? body.acteurId.slice(0, 80) : null, request.headers.get('x-walo-token'), typeof body.uid === 'string' ? body.uid.slice(0, 60) : null);
    // Les notifications partent après la réponse : l'utilisateur n'attend pas leur envoi
    if (notifications?.length && pushDisponible()) after(() => envoyer(notifications).catch((e) => console.error('[push]', e)));
    return NextResponse.json(reponse, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[chaine] action', e);
    return NextResponse.json({ error: 'db-error' }, { status: 502 });
  }
}
