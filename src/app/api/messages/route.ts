import { NextResponse, after } from 'next/server';
import { envoyer, pushDisponible } from '@/lib/push';
import { conversations, envoyerMessage, fil, jetonValide, marquerLu, messagerieDisponible, nonLus, profilExiste } from '@/lib/messagerieDb';

export const dynamic = 'force-dynamic';
export const maxDuration = 15;

const compteurs = new Map<string, { n: number; fin: number }>();
function trop(request: Request, max: number): boolean {
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const now = Date.now();
  const c = compteurs.get(ip);
  if (!c || c.fin < now) {
    compteurs.set(ip, { n: 1, fin: now + 60_000 });
    if (compteurs.size > 5000) compteurs.clear();
    return false;
  }
  return ++c.n > max;
}

const id = (v: unknown) => (typeof v === 'string' && /^[\w.-]{1,80}$/.test(v) ? v : null);
const NON = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });

/** Lecture : liste des conversations, fil d'une conversation, ou nombre de messages non lus. */
export async function GET(request: Request) {
  if (!messagerieDisponible()) return NON(503, 'no-db');
  if (trop(request, 240)) return NON(429, 'rate-limit');
  const u = new URL(request.url);
  const profil = id(u.searchParams.get('profil'));
  if (!profil) return NON(400, 'bad-request');
  try {
    if (!(await jetonValide(profil, request.headers.get('x-walo-token')))) return NON(401, 'session-invalide');
    const avec = id(u.searchParams.get('avec'));
    if (u.searchParams.get('resume')) return NextResponse.json({ nonLus: await nonLus(profil) }, { headers: { 'Cache-Control': 'no-store' } });
    if (avec) {
      const apres = u.searchParams.get('apres');
      return NextResponse.json({ messages: await fil(profil, avec, apres && !Number.isNaN(Date.parse(apres)) ? apres : null) }, { headers: { 'Cache-Control': 'no-store' } });
    }
    return NextResponse.json({ conversations: await conversations(profil) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[messages] lecture', e);
    return NON(502, 'db-error');
  }
}

/** Écriture : envoyer un message ou marquer une conversation comme lue. */
export async function POST(request: Request) {
  if (!messagerieDisponible()) return NON(503, 'no-db');
  if (trop(request, 60)) return NON(429, 'rate-limit');
  const brut = await request.text();
  if (brut.length > 4000) return NON(413, 'too-large');
  let b: { action?: string; profil?: unknown; avec?: unknown; a?: unknown; texte?: unknown; uid?: unknown; lot?: unknown };
  try {
    b = JSON.parse(brut);
  } catch {
    return NON(400, 'bad-request');
  }
  const profil = id(b.profil);
  if (!profil) return NON(400, 'bad-request');
  try {
    if (!(await jetonValide(profil, request.headers.get('x-walo-token')))) return NON(401, 'session-invalide');
    if (b.action === 'lu') {
      const avec = id(b.avec);
      if (!avec) return NON(400, 'bad-request');
      await marquerLu(profil, avec);
      return NextResponse.json({ ok: true });
    }
    if (b.action === 'envoyer') {
      const a = id(b.a);
      const uid = id(b.uid);
      const texte = typeof b.texte === 'string' ? b.texte.replace(/\s+\n/g, '\n').trim().slice(0, 1000) : '';
      if (!a || !uid || !texte || a === profil) return NON(400, 'bad-request');
      if (!(await profilExiste(a))) return NON(404, 'destinataire-inconnu');
      const l = b.lot as { id?: unknown; titre?: unknown; prix?: unknown; unite?: unknown; image?: unknown } | null | undefined;
      const lot =
        l && typeof l.id === 'string' && typeof l.titre === 'string' && typeof l.prix === 'number' && typeof l.unite === 'string'
          ? {
              id: l.id.slice(0, 80),
              titre: l.titre.slice(0, 120),
              prix: Math.max(0, Math.round(l.prix)),
              unite: l.unite.slice(0, 40),
              image: typeof l.image === 'string' && (l.image.startsWith('/') || l.image.startsWith('/produits/')) ? l.image.slice(0, 300) : undefined,
            }
          : null;
      const message = await envoyerMessage({ id: uid, de: profil, a, texte, lot });
      if (pushDisponible()) {
        after(() => envoyer([{ profilId: a, notif: { titre: 'Nouveau message', texte: texte.slice(0, 90), url: `/messages?avec=${encodeURIComponent(profil)}` } }]).catch((e) => console.error('[push]', e)));
      }
      return NextResponse.json({ message }, { headers: { 'Cache-Control': 'no-store' } });
    }
    return NON(400, 'bad-action');
  } catch (e) {
    console.error('[messages] ecriture', e);
    return NON(502, 'db-error');
  }
}
