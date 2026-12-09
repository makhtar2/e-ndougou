'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { ROLE_META, Role } from '@/data/chaine';
import { actions } from '@/data/chaineStore';

const DEMO: { role: Role; profilId: string; pour: string }[] = [
  { role: 'VENDEUR', profilId: 'c-mame-diarra', pour: 'Ouvrir sa boutique, ajouter ses produits, partager le lien à ses clients.' },
  { role: 'ACHETEUR', profilId: 'a-fall', pour: 'Commander en sécurité et venir retirer.' },
  { role: 'ADMIN', profilId: 'adm-1', pour: 'Accompagner les vendeurs et suivre le réseau.' },
];

export default function EntrerEnTantQue() {
  const router = useRouter();
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {DEMO.map((d) => {
        const m = ROLE_META[d.role];
        return (
          <li key={d.role}>
            <button
              type="button"
              onClick={() => {
                actions.connecter(d.profilId);
                router.push('/espace');
              }}
              className="card !rounded-2xl w-full text-left p-4 flex gap-4 items-start cursor-pointer active:scale-[0.99]"
            >
              <span className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${m.tone}`}><Icon name={m.icon} className="!text-[1.5rem]" /></span>
              <span className="min-w-0 flex-1">
                <strong className="block text-ink">{m.label}</strong>
                <span className="block text-sm text-ink-soft leading-snug mt-0.5">{d.pour}</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-ocean mt-2">Voir comme {m.label.toLowerCase()} <Icon name="arrow_forward" className="!text-[1rem]" /></span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
