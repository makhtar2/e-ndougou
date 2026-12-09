import { NextResponse } from 'next/server';

/**
 * Voix de l'assistant. Si ELEVENLABS_API_KEY est défini, renvoie une voix neuronale
 * très naturelle ; sinon 501 et le navigateur utilise sa meilleure voix locale.
 */
export async function POST(request: Request) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return NextResponse.json({ error: 'tts-not-configured' }, { status: 501 });

  // N'accepte que les appels depuis le site lui-même (évite de brûler le quota)
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const { text } = (await request.json().catch(() => ({}))) as { text?: string };
  if (!text || typeof text !== 'string' || text.length > 400) {
    return NextResponse.json({ error: 'invalid-text' }, { status: 400 });
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true },
    }),
  });
  if (!res.ok || !res.body) return NextResponse.json({ error: 'tts-failed' }, { status: 502 });

  return new Response(res.body, {
    headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=3600' },
  });
}
