import { NextResponse } from 'next/server';
import { abonner, cleVapid, desabonner, pushDisponible } from '@/lib/push';

export const dynamic = 'force-dynamic';

/** Clé publique nécessaire au navigateur pour s'abonner aux notifications. */
export async function GET() {
  if (!pushDisponible()) return NextResponse.json({ error: 'push-indisponible' }, { status: 503 });
  return NextResponse.json({ cle: cleVapid() });
}

export async function POST(request: Request) {
  if (!pushDisponible()) return NextResponse.json({ error: 'push-indisponible' }, { status: 503 });
  const brut = await request.text();
  if (brut.length > 5000) return NextResponse.json({ error: 'too-large' }, { status: 413 });
  let body: { profilId?: string; subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } } } | null = null;
  try {
    body = JSON.parse(brut);
  } catch {
    /* corps invalide */
  }
  const sub = body?.subscription;
  if (!body?.profilId || !sub?.endpoint?.startsWith('https://') || !sub.keys?.p256dh || !sub.keys?.auth) return NextResponse.json({ error: 'bad-request' }, { status: 400 });
  await abonner(String(body.profilId).slice(0, 80), sub as never);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { endpoint } = (await request.json().catch(() => ({}))) as { endpoint?: string };
  if (!endpoint) return NextResponse.json({ error: 'bad-request' }, { status: 400 });
  await desabonner(endpoint);
  return NextResponse.json({ ok: true });
}
