'use client';

import { useEffect, useState } from 'react';

/**
 * Messagerie entre profils. Sur le site en ligne, les messages passent par la base partagée (un message écrit
 * sur un téléphone arrive sur l'autre). Sans base (démo locale), ils restent sur l'appareil, ce qui permet quand
 * même de jouer toute la conversation en changeant de profil.
 */

export interface LotMsg {
  id: string;
  titre: string;
  prix: number;
  unite: string;
  image?: string;
}

export interface Msg {
  id: string;
  de: string;
  a: string;
  texte: string;
  lot: LotMsg | null;
  date: string;
  lu: boolean;
}

export interface ConvResume {
  autre: string;
  dernier: Msg;
  nonLus: number;
}

export class ErreurMessagerie extends Error {
  constructor(public code: 'horsligne' | 'refuse' | 'inconnu' | 'session', message: string) {
    super(message);
  }
}

const CLE_LOCAL = 'walo_messages_v1';
let local = false;

const jeton = (profil: string) => {
  try {
    return localStorage.getItem(`walo_token_${profil}`);
  } catch {
    return null;
  }
};
const entetes = (profil: string): HeadersInit => ({ 'Content-Type': 'application/json', ...(jeton(profil) ? { 'x-walo-token': jeton(profil) as string } : {}) });
const prevenir = () => window.dispatchEvent(new Event('walo-messages-maj'));

/* ───────────── Stockage de secours (sans base) ───────────── */

function lireLocal(): Msg[] {
  try {
    return JSON.parse(localStorage.getItem(CLE_LOCAL) || '[]') as Msg[];
  } catch {
    return [];
  }
}
function ecrireLocal(l: Msg[]) {
  try {
    localStorage.setItem(CLE_LOCAL, JSON.stringify(l.slice(-500)));
  } catch {
    /* stockage plein ou indisponible */
  }
}

/* ───────────── Appels ───────────── */

async function get<T>(profil: string, params: Record<string, string>): Promise<T | null> {
  if (local) return null;
  let res: Response;
  try {
    res = await fetch(`/api/messages?${new URLSearchParams({ profil, ...params })}`, { headers: entetes(profil), cache: 'no-store' });
  } catch {
    throw new ErreurMessagerie('horsligne', 'Pas de réseau.');
  }
  if (res.status === 503) {
    local = true;
    return null;
  }
  if (res.status === 401) throw new ErreurMessagerie('session', 'Session invalide sur cet appareil.');
  if (!res.ok) throw new ErreurMessagerie('refuse', 'Le serveur est occupé.');
  return (await res.json()) as T;
}

export async function listerConversations(profil: string): Promise<ConvResume[]> {
  const r = await get<{ conversations: ConvResume[] }>(profil, {});
  if (r) return r.conversations;
  const tous = lireLocal().filter((m) => m.de === profil || m.a === profil);
  const parAutre = new Map<string, Msg[]>();
  for (const m of tous) {
    const autre = m.de === profil ? m.a : m.de;
    parAutre.set(autre, [...(parAutre.get(autre) ?? []), m]);
  }
  return [...parAutre.entries()]
    .map(([autre, ms]) => ({ autre, dernier: ms[ms.length - 1], nonLus: ms.filter((m) => m.a === profil && !m.lu).length }))
    .sort((x, y) => y.dernier.date.localeCompare(x.dernier.date));
}

export async function lireFil(profil: string, autre: string, apres?: string): Promise<Msg[]> {
  const r = await get<{ messages: Msg[] }>(profil, { avec: autre, ...(apres ? { apres } : {}) });
  if (r) return r.messages;
  return lireLocal().filter((m) => (m.de === profil && m.a === autre) || (m.de === autre && m.a === profil));
}

export async function envoyerMsg(profil: string, a: string, texte: string, lot: LotMsg | null, uid: string): Promise<Msg> {
  if (!local) {
    let res: Response;
    try {
      res = await fetch('/api/messages', { method: 'POST', headers: entetes(profil), body: JSON.stringify({ action: 'envoyer', profil, a, texte, lot, uid }) });
    } catch {
      throw new ErreurMessagerie('horsligne', 'Pas de réseau.');
    }
    if (res.status === 503) local = true;
    else {
      if (res.status === 404) throw new ErreurMessagerie('inconnu', 'Le vendeur n’est pas encore enregistré.');
      if (res.status === 401) throw new ErreurMessagerie('session', 'Session invalide sur cet appareil.');
      if (!res.ok) throw new ErreurMessagerie('refuse', 'Message non envoyé.');
      prevenir();
      return ((await res.json()) as { message: Msg }).message;
    }
  }
  const tous = lireLocal();
  const existant = tous.find((m) => m.id === uid);
  if (existant) return existant;
  const m: Msg = { id: uid, de: profil, a, texte, lot, date: new Date().toISOString(), lu: false };
  ecrireLocal([...tous, m]);
  prevenir();
  return m;
}

export async function marquerLu(profil: string, autre: string) {
  if (!local) {
    try {
      const res = await fetch('/api/messages', { method: 'POST', headers: entetes(profil), body: JSON.stringify({ action: 'lu', profil, avec: autre }) });
      if (res.status !== 503) {
        prevenir();
        return;
      }
      local = true;
    } catch {
      return;
    }
  }
  const tous = lireLocal();
  if (!tous.some((m) => m.a === profil && m.de === autre && !m.lu)) return;
  ecrireLocal(tous.map((m) => (m.a === profil && m.de === autre ? { ...m, lu: true } : m)));
  prevenir();
}

/** Nombre de messages non lus, rafraîchi toutes les 15 secondes et à chaque changement. */
export function useNonLus(profil: string | undefined): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!profil) return;
    let actif = true;
    const maj = async () => {
      try {
        const r = await get<{ nonLus: number }>(profil, { resume: '1' });
        const total = r ? r.nonLus : lireLocal().filter((m) => m.a === profil && !m.lu).length;
        if (actif) setN(total);
      } catch {
        /* réseau coupé : on garde le dernier chiffre */
      }
    };
    void maj();
    const t = window.setInterval(maj, 15000);
    window.addEventListener('walo-messages-maj', maj);
    return () => {
      actif = false;
      window.clearInterval(t);
      window.removeEventListener('walo-messages-maj', maj);
    };
  }, [profil]);
  return profil ? n : 0;
}
