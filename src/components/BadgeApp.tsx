'use client';

import { useEffect } from 'react';
import { commandesDuProfil } from '@/data/chaine';
import { actionsPour } from '@/components/chaine/Commandes';
import { useChaine } from '@/data/chaineStore';

/** Pastille sur l'icône de l'app installée : nombre d'actions qui attendent le profil connecté. */
export default function BadgeApp() {
  const { state, moi } = useChaine();
  const nombre = moi ? commandesDuProfil(state, moi).filter((c) => actionsPour(c, moi, () => {}).some((a) => a.primaire)).length : 0;

  useEffect(() => {
    const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    if (nombre > 0) nav.setAppBadge?.(nombre).catch(() => {});
    else nav.clearAppBadge?.().catch(() => {});
    document.title = document.title.replace(/^\(\d+\)\s*/, '');
    if (nombre > 0) document.title = `(${nombre}) ${document.title}`;
  }, [nombre]);

  return null;
}
