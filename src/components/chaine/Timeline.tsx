import React from 'react';
import Icon from '@/components/Icon';
import { Evt, ROLE_META } from '@/data/chaine';

export function Timeline({ evenements }: { evenements: Evt[] }) {
  return (
    <ol className="relative space-y-4 pl-11 before:absolute before:left-[0.95rem] before:top-2 before:bottom-2 before:w-px before:bg-ink/15">
      {evenements.map((e, i) => {
        const meta = e.role === 'SYSTEME' ? null : ROLE_META[e.role];
        const derniere = i === evenements.length - 1;
        return (
          <li key={i} className="relative">
            <span className={`absolute -left-11 top-0 w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white ${derniere ? 'bg-ocean text-white' : 'bg-lagoon-soft text-ocean'}`}>
              <Icon name={meta?.icon ?? 'check'} className="!text-[1rem]" />
            </span>
            <p className="text-sm text-ink leading-snug">{e.label}</p>
            <p className="text-xs text-ink-faint mt-0.5">
              {e.acteur} · {new Date(e.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

const ETAPES = ['Commandée', 'Prête à retirer', 'Retirée'];

/** Barre de progression de la commande. */
export function Progression({ etape, annulee }: { etape: number; annulee?: boolean }) {
  if (annulee) return null;
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label="Progression de la commande">
      {ETAPES.map((l, i) => (
        <li key={l} className="space-y-1.5">
          <span className={`block h-1.5 rounded-full ${i < etape ? 'bg-ocean' : 'bg-ink/10'}`} />
          <span className={`block text-[11px] leading-tight ${i < etape ? 'text-ocean font-semibold' : 'text-ink-faint'}`}>{l}</span>
        </li>
      ))}
    </ol>
  );
}
