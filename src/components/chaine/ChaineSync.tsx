'use client';

import { useEffect } from 'react';
import { demarrerSynchro } from '@/data/chaineStore';
import { toast } from '@/components/Toaster';
import { appliquerTexte } from '@/lib/preferences';

/** Lance la synchronisation avec la base partagée et signale les actions refusées par le serveur. */
export default function ChaineSync() {
  useEffect(() => {
    appliquerTexte();
    const arret = demarrerSynchro();
    const surErreur = (e: Event) => toast(`Une autre personne a agi avant vous : ${String((e as CustomEvent).detail || 'action refusée.')}`, 'err');
    window.addEventListener('walo-chaine-erreur', surErreur);
    return () => {
      arret();
      window.removeEventListener('walo-chaine-erreur', surErreur);
    };
  }, []);
  return null;
}
