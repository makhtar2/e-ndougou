import React from 'react';

const ETOILE = 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z';

/** Étoiles en lecture seule (remplissage partiel) avec une alternative texte pour les lecteurs d'écran. */
export default function Etoiles({ valeur, taille = 16, className = '' }: { valeur: number; taille?: number; className?: string }) {
  const id = React.useId();
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${valeur.toFixed(1).replace('.', ',')} sur 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const part = Math.max(0, Math.min(1, valeur - i));
        return (
          <svg key={i} width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id={`${id}-${i}`}>
                <stop offset={`${part * 100}%`} stopColor="#f2a516" />
                <stop offset={`${part * 100}%`} stopColor="#d9dfd2" />
              </linearGradient>
            </defs>
            <path d={ETOILE} fill={`url(#${id}-${i})`} />
          </svg>
        );
      })}
    </span>
  );
}

/** « ★ 4,8 (12 avis) » compact pour les cartes. */
export function NoteCompacte({ moyenne, nb }: { moyenne: number; nb: number }) {
  if (nb === 0) return <span className="text-xs text-ink-faint">Nouveau vendeur</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
      <Etoiles valeur={1} taille={13} />
      <strong className="text-ink">{moyenne.toFixed(1).replace('.', ',')}</strong>
      <span>({nb} avis)</span>
    </span>
  );
}
