'use client';

import { useSyncExternalStore } from 'react';

const CLE = 'walo_favoris';
const VIDE: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function lire(): string[] {
  if (cache) return cache;
  if (typeof window === 'undefined') return VIDE;
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) || '[]');
    cache = Array.isArray(brut) ? brut.filter((x): x is string => typeof x === 'string').slice(0, 200) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function ecrire(ids: string[]) {
  cache = ids;
  try {
    localStorage.setItem(CLE, JSON.stringify(ids));
  } catch {
    /* stockage indisponible */
  }
  listeners.forEach((l) => l());
}

function abonner(cb: () => void) {
  listeners.add(cb);
  const surStockage = (e: StorageEvent) => {
    if (e.key === CLE) {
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

/** Lots mis de côté sur cet appareil (cœur sur les cartes du marché). */
export function useFavoris() {
  const ids = useSyncExternalStore(abonner, lire, () => VIDE);
  return {
    ids,
    estFavori: (id: string) => ids.includes(id),
    basculer: (id: string) => ecrire(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]),
  };
}
