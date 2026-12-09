'use client';

import { useSyncExternalStore } from 'react';
import { Annonce } from '@/data/annonces';
import { ChaineState, SEED, profilDe } from '@/data/chaine';
import { ActionChaine, NouveauLot, NouveauProfil, ReglagesBoutique, Resultat, executer } from '@/data/chaineReducer';

export type { NouveauProfil, Resultat } from '@/data/chaineReducer';

/**
 * Store de la marketplace côté téléphone.
 * - Réponse immédiate : l'action s'applique d'abord en local (même règles que le serveur).
 * - Partage : l'action part ensuite vers la base Neon ; la réponse du serveur fait foi.
 * - Sans réseau ou sans base : l'app continue en local, les actions en attente repartent au retour du réseau.
 */

const CLE_ETAT = 'walo_chaine_v6';
const CLE_SESSION = 'walo_chaine_session';
const CLE_FILE = 'walo_chaine_file';
const INTERVALLE_MS = 5000;

type Entites = Pick<ChaineState, 'profils' | 'lots' | 'commandes'>;
export type StatutSynchro = 'init' | 'partage' | 'local' | 'horsligne';
interface EnAttente {
  action: ActionChaine;
  acteurId: string | null;
  /** Identifiant d'envoi : le serveur ignore un doublon (réponse perdue puis nouvel essai). */
  uid?: string;
}

/* ───────────────────────── État local ───────────────────────── */

const listeners = new Set<() => void>();
const notifier = () => listeners.forEach((l) => l());

let cache: ChaineState | null = null;
let statut: StatutSynchro = 'init';
let file: EnAttente[] = [];
let fileChargee = false;
let enVol = false;

function charger(): ChaineState {
  if (cache) return cache;
  if (typeof window === 'undefined') return SEED;
  try {
    const raw = localStorage.getItem(CLE_ETAT);
    const ent: Entites = raw ? JSON.parse(raw) : SEED;
    cache = { profils: ent.profils, lots: ent.lots, commandes: ent.commandes, sessionId: localStorage.getItem(CLE_SESSION) };
  } catch {
    cache = { ...SEED, sessionId: null };
  }
  return cache;
}

function persister(etat: ChaineState) {
  try {
    localStorage.setItem(CLE_ETAT, JSON.stringify({ profils: etat.profils, lots: etat.lots, commandes: etat.commandes }));
    if (etat.sessionId) localStorage.setItem(CLE_SESSION, etat.sessionId);
    else localStorage.removeItem(CLE_SESSION);
  } catch {
    /* stockage indisponible : l'état reste en mémoire */
  }
}

function ecrire(etat: ChaineState) {
  cache = etat;
  persister(etat);
  notifier();
}

function chargerFile() {
  if (fileChargee || typeof window === 'undefined') return;
  fileChargee = true;
  try {
    file = JSON.parse(localStorage.getItem(CLE_FILE) || '[]');
  } catch {
    file = [];
  }
}
const persisterFile = () => {
  try {
    localStorage.setItem(CLE_FILE, JSON.stringify(file));
  } catch {
    /* stockage indisponible */
  }
};

function definirStatut(s: StatutSynchro) {
  if (statut === s) return;
  statut = s;
  notifier();
}

/** Remplace profils, lots et commandes par la version du serveur, sans toucher à la session de cet appareil. */
function appliquerServeur(etat: Entites) {
  const actuel = charger();
  const identique =
    JSON.stringify([actuel.profils, actuel.lots, actuel.commandes]) === JSON.stringify([etat.profils, etat.lots, etat.commandes]);
  if (!identique) ecrire({ ...actuel, profils: etat.profils, lots: etat.lots, commandes: etat.commandes });
}

/* ───────────────────────── Synchronisation ───────────────────────── */

async function flush() {
  chargerFile();
  if (enVol || statut === 'local' || file.length === 0) return;
  enVol = true;
  try {
    while (file.length > 0) {
      const item = file[0];
      let res: Response;
      try {
        const jeton = item.acteurId ? localStorage.getItem(`walo_token_${item.acteurId}`) : null;
        res = await fetch('/api/chaine', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(jeton ? { 'x-walo-token': jeton } : {}) }, body: JSON.stringify(item) });
      } catch {
        definirStatut('horsligne');
        return;
      }
      if (res.status === 503) {
        file = [];
        persisterFile();
        definirStatut('local');
        return;
      }
      if (res.status === 429 || res.status === 413 || res.status === 400) {
        file.shift();
        persisterFile();
        window.dispatchEvent(new CustomEvent('walo-chaine-erreur', { detail: 'trop de requêtes, réessayez dans une minute.' }));
        continue;
      }
      if (!res.ok) {
        definirStatut('horsligne');
        return;
      }
      const data = (await res.json()) as { resultat: Resultat; etat: Entites; jeton?: string };
      if (data.jeton && data.resultat.ok && data.resultat.id) {
        try {
          localStorage.setItem(`walo_token_${data.resultat.id}`, data.jeton);
        } catch {
          /* stockage indisponible */
        }
      }
      file.shift();
      persisterFile();
      definirStatut('partage');
      if (!data.resultat.ok) window.dispatchEvent(new CustomEvent('walo-chaine-erreur', { detail: data.resultat.erreur }));
      if (file.length === 0) appliquerServeur(data.etat);
    }
  } finally {
    enVol = false;
  }
}

async function tirer() {
  chargerFile();
  if (statut === 'local') return;
  if (file.length > 0 || enVol) return flush();
  try {
    const res = await fetch('/api/chaine', { cache: 'no-store' });
    if (res.status === 503) return definirStatut('local');
    if (!res.ok) return definirStatut('horsligne');
    const { etat } = (await res.json()) as { etat: Entites };
    if (file.length === 0 && !enVol) appliquerServeur(etat);
    definirStatut('partage');
  } catch {
    definirStatut('horsligne');
  }
}

/** Synchronisation à la demande (tirer pour actualiser). */
export async function actualiser() {
  await flush();
  await tirer();
}

let synchroActive = false;
/** Démarre la synchronisation (une seule fois) ; renvoie la fonction d'arrêt. */
export function demarrerSynchro(): () => void {
  if (synchroActive || typeof window === 'undefined') return () => {};
  synchroActive = true;
  void tirer();
  const minuteur = window.setInterval(() => {
    if (!document.hidden) void tirer();
  }, INTERVALLE_MS);
  const reprise = () => void tirer();
  window.addEventListener('online', reprise);
  document.addEventListener('visibilitychange', reprise);
  return () => {
    synchroActive = false;
    window.clearInterval(minuteur);
    window.removeEventListener('online', reprise);
    document.removeEventListener('visibilitychange', reprise);
  };
}

/* ───────────────────────── Actions ───────────────────────── */

const idUnique = (prefixe: string) => `${prefixe}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const maintenant = () => new Date().toISOString();

function lancer(action: ActionChaine): Resultat {
  const s = charger();
  const { state, resultat } = executer(s, action, s.sessionId);
  if (resultat.ok) {
    ecrire(state);
    if (statut !== 'local') {
      chargerFile();
      file.push({ action, acteurId: s.sessionId, uid: idUnique('u-') });
      persisterFile();
      void flush();
    }
  }
  return resultat;
}

export const actions = {
  creerProfil(input: NouveauProfil): Resultat {
    const r = lancer({ type: 'creerProfil', id: idUnique('p-'), now: maintenant(), input });
    if (r.ok && r.id && !input.creePar) ecrire({ ...charger(), sessionId: r.id });
    return r;
  },

  connecter(id: string) {
    const s = charger();
    if (profilDe(s, id)) ecrire({ ...s, sessionId: id });
  },

  deconnecter() {
    ecrire({ ...charger(), sessionId: null });
  },

  async reinitialiser() {
    file = [];
    persisterFile();
    if (statut !== 'local') {
      try {
        const res = await fetch('/api/chaine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reinit: true }) });
        if (res.ok) {
          const { etat } = (await res.json()) as { etat: Entites };
          ecrire({ ...etat, sessionId: null });
          return;
        }
      } catch {
        /* on repart de la version locale */
      }
    }
    ecrire({ ...SEED, sessionId: null });
  },

  /** Importe une annonce du marché dans la chaîne (profil vendeur + lot) et renvoie l'id du lot. */
  assurerLotDepuisAnnonce(a: Annonce): string {
    lancer({ type: 'assurerLot', now: maintenant(), annonce: a });
    return `lot-${a.id}`;
  },

  publierLot: (input: NouveauLot): Resultat => lancer({ type: 'publierLot', id: idUnique('lot-'), now: maintenant(), input }),
  majLot: (lotId: string, changements: { prixUnite?: number; ajouterUnites?: number; retirerDeLaVente?: boolean }): Resultat => lancer({ type: 'majLot', lotId, now: maintenant(), ...changements }),
  majBoutique: (reglages: ReglagesBoutique): Resultat => lancer({ type: 'majBoutique', now: maintenant(), reglages }),
  commander: (lotId: string, unites: number, retrait?: string, paiement?: { mode: string; tel: string }): Resultat => lancer({ type: 'commander', id: idUnique('cmd-'), now: maintenant(), lotId, unites, retrait, mode: paiement?.mode, tel: paiement?.tel }),
  confirmer: (cmdId: string): Resultat => lancer({ type: 'confirmer', cmdId, now: maintenant() }),
  refuser: (cmdId: string): Resultat => lancer({ type: 'refuser', cmdId, now: maintenant() }),
  annuler: (cmdId: string): Resultat => lancer({ type: 'annuler', cmdId, now: maintenant() }),
  retirer: (cmdId: string): Resultat => lancer({ type: 'retirer', cmdId, now: maintenant() }),
  noter: (cmdId: string, note: number, commentaire?: string): Resultat => lancer({ type: 'noter', cmdId, now: maintenant(), note, commentaire }),
};

/* ───────────────────────── Hooks ───────────────────────── */

function abonner(cb: () => void) {
  listeners.add(cb);
  const surStockage = (e: StorageEvent) => {
    if (e.key === CLE_ETAT || e.key === CLE_SESSION) {
      cache = null;
      cb();
    }
  };
  window.addEventListener('storage', surStockage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', surStockage);
  };
}

export function useChaine() {
  const state = useSyncExternalStore(abonner, charger, () => SEED);
  const moi = state.sessionId ? state.profils.find((p) => p.id === state.sessionId) : undefined;
  return { state, moi, actions };
}

export function useSynchro(): StatutSynchro {
  return useSyncExternalStore(abonner, () => statut, () => 'init' as StatutSynchro);
}
