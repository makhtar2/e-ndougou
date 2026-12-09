'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Icon from '@/components/Icon';

const RACINES = ['/', '/marche', '/carte', '/messages', '/espace'];
const TITRES: Record<string, string> = {
  '/vendre': 'Ma boutique',
  '/chaine': 'La chaîne',
  '/tracabilite': 'Traçabilité',
  '/service-client': 'Assistance',
  '/boutique': 'Boutique',
  '/boutique/panier': 'Panier',
  '/blog': 'Conseils',
  '/a-propos': 'À propos',
  '/services': 'Services',
  '/realisations': 'Réalisations',
  '/contact': 'Contact',
};

/**
 * Barre de navigation des écrans secondaires sur téléphone et tablette.
 * Une app installée n'a pas de bouton « retour » du navigateur : celui-ci le remplace.
 */
export default function BarreRetour() {
  const pathname = usePathname();
  const router = useRouter();
  if (RACINES.includes(pathname) || pathname.startsWith('/admin')) return null;

  const titre = TITRES[pathname] ?? (pathname.startsWith('/lot/') ? 'Passeport du lot' : pathname.startsWith('/blog/') ? 'Article' : '');
  const retour = () => {
    if (window.history.length > 1) router.back();
    else router.push('/');
  };

  return (
    <nav aria-label="Navigation secondaire" className="lg:hidden sticky top-0 z-40 bg-foam/90 backdrop-blur-lg border-b border-ink/8 pt-[env(safe-area-inset-top)]">
      <div className="h-12 px-2 flex items-center gap-1">
        <button type="button" onClick={retour} aria-label="Retour" className="w-11 h-11 rounded-full flex items-center justify-center text-ink hover:bg-ink/5 active:bg-ink/10 cursor-pointer">
          <Icon name="arrow_back" className="!text-[1.4rem]" />
        </button>
        <p className="font-semibold text-ink truncate">{titre}</p>
      </div>
    </nav>
  );
}
