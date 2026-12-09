'use client';

import React, {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';
import { Produit } from '@/data/produits';

export interface CartLine {
  produit: Produit;
  quantite: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  total: number;
  add: (id: string) => void;
  remove: (id: string) => void;
  setQuantite: (id: string, quantite: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'bishriagro-panier';

type StoredCart = Record<string, number>; // id produit -> quantité

const listeners = new Set<() => void>();
const emptyCart: StoredCart = {};
let cachedRaw: string | null = null;
let cachedParsed: StoredCart = emptyCart;

function getSnapshot(): StoredCart {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedParsed = raw ? JSON.parse(raw) : emptyCart;
    } catch {
      cachedParsed = emptyCart;
    }
  }
  return cachedParsed;
}

function getServerSnapshot(): StoredCart {
  return emptyCart;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function writeStore(next: StoredCart): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* stockage indisponible : le panier reste en mémoire pour cette session */
  }
  listeners.forEach((listener) => listener());
}

interface CartProviderProps {
  children: React.ReactNode;
  produits: Produit[];
}

export function CartProvider({ children, produits }: CartProviderProps) {
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const value = useMemo<CartContextValue>(() => {
    const lines: CartLine[] = Object.entries(stored)
      .map(([id, quantite]) => {
        const produit = produits.find((p) => p.id === id);
        return produit ? { produit, quantite } : null;
      })
      .filter((l): l is CartLine => l !== null && l.quantite > 0);

    return {
      lines,
      count: lines.reduce((n, l) => n + l.quantite, 0),
      total: lines.reduce((n, l) => n + l.quantite * l.produit.prix, 0),
      add: (id) =>
        writeStore({ ...stored, [id]: Math.min((stored[id] ?? 0) + 1, 99) }),
      remove: (id) => {
        const next = { ...stored };
        delete next[id];
        writeStore(next);
      },
      setQuantite: (id, quantite) => {
        if (quantite <= 0) {
          const next = { ...stored };
          delete next[id];
          writeStore(next);
          return;
        }
        writeStore({ ...stored, [id]: Math.min(quantite, 99) });
      },
      clear: () => writeStore({}),
    };
  }, [stored, produits]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé sous <CartProvider>');
  return ctx;
}
