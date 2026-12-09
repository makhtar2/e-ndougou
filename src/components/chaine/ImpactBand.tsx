'use client';

import React from 'react';
import Icon from '@/components/Icon';
import { fcfa, impactDe } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';

/** Chiffres en direct de la plateforme (calculés sur les commandes et profils réels de l'app). */
export default function ImpactBand({ sombre = false }: { sombre?: boolean }) {
  const { state } = useChaine();
  const imp = impactDe(state);
  const gmv = state.commandes.filter((c) => c.statut === 'RETIREE').reduce((t, c) => t + c.sousTotal, 0);
  const items = [
    { icon: 'trending_up', value: fcfa(gmv), label: 'vendus en direct, sans intermédiaire' },
    { icon: 'qr_code', value: `${(imp.kgVendus / 1000).toFixed(1)} t`, label: 'de produits locaux vendus' },
    { icon: 'groups', value: String(state.profils.filter((p) => p.role !== 'ADMIN').length), label: 'vendeurs et acheteurs inscrits' },
    { icon: 'spa', value: `${imp.femmesPct} %`, label: 'de femmes parmi les acteurs' },
  ];
  return (
    <ul className={`grid grid-cols-2 lg:grid-cols-4 gap-3 ${sombre ? '' : ''}`} aria-label="Impact de la plateforme">
      {items.map((i) => (
        <li key={i.label} className={`rounded-2xl p-4 sm:p-5 ${sombre ? 'bg-white/10 text-white' : 'bg-white border border-ink/10 shadow-sm'}`}>
          <Icon name={i.icon} className={`!text-[1.4rem] ${sombre ? 'text-coral' : 'text-ocean'}`} />
          <p className={`font-display text-2xl sm:text-3xl font-semibold mt-2 leading-tight ${sombre ? 'text-white' : 'text-ink'}`}>{i.value}</p>
          <p className={`text-sm mt-1 leading-snug ${sombre ? 'text-white/75' : 'text-ink-soft'}`}>{i.label}</p>
        </li>
      ))}
    </ul>
  );
}
