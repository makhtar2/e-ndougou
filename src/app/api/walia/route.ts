import { NextResponse } from 'next/server';
import { PRODUITS_TYPES } from '@/data/catalogue';

/**
 * Cerveau de WALIA. Si une clé d'IA est configurée (ANTHROPIC_API_KEY, ou AI_GATEWAY_API_KEY), la demande est
 * comprise par un vrai modèle de langage ; sinon la route répond 501 et l'app utilise son moteur local.
 * L'IA ne fait jamais d'action seule : elle propose un « geste » que la personne valide d'un bouton.
 */

const MODELE = 'claude-3-5-sonnet-latest';
const compteur = new Map<string, { n: number; debut: number }>();

function limite(ip: string) {
  const now = Date.now();
  const c = compteur.get(ip);
  if (!c || now - c.debut > 60_000) {
    compteur.set(ip, { n: 1, debut: now });
    return false;
  }
  c.n++;
  return c.n > 20;
}

const catalogue = PRODUITS_TYPES.filter((p) => p.cle !== 'autre')
  .map((p) => `${p.cle} (${p.nom}, ${p.unite}, prix conseillé ${p.prix} FCFA, mots: ${p.mots.join('/')})`)
  .join('\n');

const consignes = (lang: 'wo' | 'fr') => `Tu es WALIA (« guide » en wolof), l'assistant vocal de E-Ndougou, une marketplace de boutiques de la Vallée du Fleuve Sénégal (Saint-Louis).
Tu parles à des vendeurs (produits agricoles ou transformés : thiéré, couscous, confitures…) qui maîtrisent peu les outils numériques, et à des acheteurs.
Pas de livraison : les clients retirent leur commande chez le vendeur. Paiement bloqué jusqu'au retrait, commission de 3 % sur le vendeur.

Langue de réponse : ${lang === 'wo' ? 'wolof simple et chaleureux (phrases courtes, mots du quotidien, quelques mots français si le wolof est trop technique)' : 'français très simple'}.
Style : 1 à 2 phrases courtes, naturelles, comme une personne qui parle. Jamais de jargon, jamais de liste, jamais d'émoji.
Tu ne connais que ce qui est dans le CONTEXTE. N'invente ni prix du marché, ni commande, ni météo : si tu ne sais pas, dis-le simplement.

Produits du catalogue (clé exacte à utiliser) :
${catalogue}

Réponds UNIQUEMENT par un objet JSON :
{"texte": "réponse affichée",
 "parle": "même réponse écrite pour être lue par une voix française (wolof phonétisé : ë=eu, x=kh, ñ=gn, c=tch, j=dj, ou=u)",
 "geste": null ou
   {"type":"ajout","cle":"<clé du catalogue>","unites":<nombre>,"prix":<FCFA par unité>}   (le vendeur veut ajouter un produit)
   {"type":"confirmer","cmdId":"<id d'une commande en attente du CONTEXTE>"}               (il veut confirmer une commande)
   {"type":"partager"}                                                                      (il veut envoyer le lien de sa boutique)
   {"type":"ouvrir"}                                                                        (la personne n'a pas de boutique et veut vendre)
}
Règles : un geste est seulement une proposition, tu le décris dans "texte" et demandes l'accord. Si la quantité ou le prix manquent, mets le prix conseillé du catalogue et demande de vérifier. Si la personne n'est pas vendeur, propose "ouvrir" pour toute demande de vente.`;

interface Entree {
  message?: unknown;
  lang?: unknown;
  historique?: unknown;
  contexte?: unknown;
}

export async function POST(request: Request) {
  const cleAnthropic = process.env.ANTHROPIC_API_KEY;
  const cleGateway = process.env.AI_GATEWAY_API_KEY;
  const cleGroq = process.env.GROQ_API_KEY;
  if (!cleAnthropic && !cleGateway && !cleGroq) return NextResponse.json({ error: 'ia-non-configuree' }, { status: 501 });

  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (limite(ip)) return NextResponse.json({ error: 'trop-de-demandes' }, { status: 429 });

  const brut = await request.text();
  if (brut.length > 12_000) return NextResponse.json({ error: 'trop-gros' }, { status: 413 });
  let corps: Entree;
  try {
    corps = JSON.parse(brut) as Entree;
  } catch {
    return NextResponse.json({ error: 'invalide' }, { status: 400 });
  }
  const message = typeof corps.message === 'string' ? corps.message.trim().slice(0, 400) : '';
  if (!message) return NextResponse.json({ error: 'invalide' }, { status: 400 });
  const lang = corps.lang === 'fr' ? 'fr' : 'wo';
  const historique = (Array.isArray(corps.historique) ? corps.historique : [])
    .slice(-6)
    .filter((h): h is { role: 'user' | 'assistant'; content: string } => Boolean(h) && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
    .map((h) => ({ role: h.role, content: h.content.slice(0, 400) }));
  const contexte = JSON.stringify(corps.contexte ?? {}).slice(0, 4000);

  const messages = [...historique, { role: 'user' as const, content: `CONTEXTE: ${contexte}\n\nMESSAGE: ${message}` }];

  try {
    const controller = new AbortController();
    const minuteur = setTimeout(() => controller.abort(), 12_000);
    let texte = '';
    if (cleGroq) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${cleGroq}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', response_format: { type: 'json_object' }, max_tokens: 400, messages: [{ role: 'system', content: consignes(lang) }, ...messages] }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`groq ${res.status}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      texte = data.choices?.[0]?.message?.content ?? '';
    } else if (cleAnthropic) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': cleAnthropic, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODELE, max_tokens: 400, system: consignes(lang), messages }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`anthropic ${res.status}`);
      const data = (await res.json()) as { content?: { type: string; text?: string }[] };
      texte = data.content?.find((c) => c.type === 'text')?.text ?? '';
    } else {
      const res = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${cleGateway}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model: `anthropic/${MODELE}`, max_tokens: 400, messages: [{ role: 'system', content: consignes(lang) }, ...messages] }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`gateway ${res.status}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      texte = data.choices?.[0]?.message?.content ?? '';
    }
    clearTimeout(minuteur);

    const json = texte.match(/\{[\s\S]*\}/)?.[0];
    if (!json) throw new Error('reponse-illisible');
    const r = JSON.parse(json) as { texte?: unknown; parle?: unknown; geste?: unknown };
    if (typeof r.texte !== 'string' || !r.texte) throw new Error('reponse-vide');

    // Le geste est revérifié ici : seules des formes connues repartent vers l'app
    let geste: unknown = null;
    const g = r.geste as { type?: string; cle?: string; unites?: number; prix?: number; cmdId?: string } | null;
    if (g && typeof g === 'object') {
      if (g.type === 'ajout' && PRODUITS_TYPES.some((p) => p.cle === g.cle)) {
        geste = { type: 'ajout', cle: g.cle, unites: Math.min(100000, Math.max(1, Math.round(Number(g.unites) || 1))), prix: Math.min(5_000_000, Math.max(1, Math.round(Number(g.prix) || 0))) || undefined };
      } else if (g.type === 'confirmer' && typeof g.cmdId === 'string') geste = { type: 'confirmer', cmdId: g.cmdId.slice(0, 60) };
      else if (g.type === 'partager' || g.type === 'ouvrir') geste = { type: g.type };
    }
    return NextResponse.json({ texte: r.texte.slice(0, 500), parle: typeof r.parle === 'string' && r.parle ? r.parle.slice(0, 500) : r.texte.slice(0, 500), geste });
  } catch (e) {
    console.error('walia', e instanceof Error ? e.message : e);
    return NextResponse.json({ error: 'ia-indisponible' }, { status: 502 });
  }
}
