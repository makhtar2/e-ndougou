import { NextResponse } from 'next/server';
import { processVoiceQuery } from '@/lib/voiceEngine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Veuillez fournir une requête textuelle ou vocale valide.' },
        { status: 400 }
      );
    }

    const result = processVoiceQuery(query);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Erreur API assistant-vocal:', error);
    return NextResponse.json(
      { error: 'Une erreur interne est survenue lors de l’analyse vocale.' },
      { status: 500 }
    );
  }
}
