'use client';

import React, { useState } from 'react';
import Image from 'next/image';

type Type = 'oignon' | 'riz' | 'tomate' | 'piment' | 'patate' | 'farine' | 'poisson' | 'sac';

function detecter(texte: string): Type {
  const t = texte.toLowerCase();
  if (/oignon|soble|galmi/.test(t)) return 'oignon';
  if (/riz|paddy|ceeb|sahel/.test(t)) return 'riz';
  if (/tomate|tamaate|concentr/.test(t)) return 'tomate';
  if (/piment|kaani/.test(t)) return 'piment';
  if (/patate/.test(t)) return 'patate';
  if (/farine|mil |maïs|mais/.test(t)) return 'farine';
  if (/poisson|thiof|capitaine|dorade|sompat|yaboy|sardin|chinchard|maquereau|tilapia|silure|crevette|poulpe|mérou|merou/.test(t)) return 'poisson';
  return 'sac';
}

/** Illustration de secours : s'affiche si la photo est absente ou ne charge pas (réseau faible au champ). */
function Illustration({ type }: { type: Type }) {
  return (
    <svg viewBox="0 0 200 125" className="absolute inset-0 w-full h-full" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="125" fill={type === 'poisson' ? '#e3f3f6' : '#eef5e6'} />
      <path d="M0 88 C40 80 70 96 110 88 S170 78 200 86 V125 H0Z" fill={type === 'poisson' ? '#c4e6ec' : '#d6e9cc'} />
      <path d="M0 100 C50 94 90 108 130 100 S180 94 200 100 V125 H0Z" fill={type === 'poisson' ? '#a7d8e1' : '#c2dcb4'} />
      <g transform="translate(100 62)">
        {type === 'oignon' && (
          <>
            <path d="M-4 -34 Q0 -48 4 -34" stroke="#55a13c" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M0 -32 C-34 -22 -40 18 0 30 C40 18 34 -22 0 -32Z" fill="#8e3a6b" />
            <path d="M0 -30 C-14 -10 -14 12 0 28 M0 -30 C14 -10 14 12 0 28" stroke="#b06094" strokeWidth="2.5" fill="none" />
          </>
        )}
        {type === 'tomate' && (
          <>
            <circle cx="0" cy="4" r="30" fill="#d6382c" />
            <path d="M-12 -24 L0 -16 L12 -24 L6 -14 L16 -8 L0 -10 L-16 -8 L-6 -14Z" fill="#2f7d32" />
            <ellipse cx="-10" cy="-4" rx="6" ry="9" fill="#fff" opacity=".25" />
          </>
        )}
        {type === 'riz' && (
          <>
            <path d="M0 34 V-30" stroke="#a88a3d" strokeWidth="3" strokeLinecap="round" />
            {[-26, -14, -2, 10].map((y, i) => (
              <g key={y}>
                <ellipse cx={-9} cy={y + 2} rx="5" ry="10" fill="#e3c76a" transform={`rotate(-30 -9 ${y + 2})`} />
                <ellipse cx={9} cy={y + 8} rx="5" ry="10" fill="#d4b455" transform={`rotate(30 9 ${y + 8})`} />
                {i === 0 && <ellipse cx="0" cy="-34" rx="5" ry="10" fill="#e3c76a" />}
              </g>
            ))}
          </>
        )}
        {type === 'piment' && (
          <>
            <path d="M-26 -18 C-6 -34 30 -14 22 26 C12 14 -6 6 -26 -18Z" fill="#c0392b" />
            <path d="M-26 -18 L-34 -26" stroke="#2f7d32" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
        {type === 'patate' && (
          <>
            <path d="M-38 6 C-34 -20 10 -32 34 -12 C44 0 30 24 4 26 C-18 28 -40 22 -38 6Z" fill="#d9772b" />
            <path d="M-20 4 Q-4 -6 14 2 M-8 14 Q8 8 20 12" stroke="#b25a18" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        )}
        {type === 'poisson' && (
          <>
            <path d="M-40 0 C-24 -24 14 -26 30 -4 L46 -18 L42 0 L46 18 L30 4 C14 26 -24 24 -40 0Z" fill="#4f8fa8" />
            <path d="M-40 0 C-24 10 10 12 30 4 C14 26 -24 24 -40 0Z" fill="#d7e8ee" />
            <path d="M-6 -20 Q4 -30 14 -18" fill="#3a7189" />
            <path d="M-14 -12 Q-8 0 -14 12" stroke="#3a7189" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <circle cx="-26" cy="-4" r="3.5" fill="#1d3b47" />
          </>
        )}
        {(type === 'farine' || type === 'sac') && (
          <>
            <path d="M-30 -10 Q-30 -34 0 -34 Q30 -34 30 -10 V30 Q30 38 22 38 H-22 Q-30 38 -30 30Z" fill="#c9a36a" />
            <path d="M-16 -22 H16" stroke="#7a5230" strokeWidth="4" strokeLinecap="round" />
            <rect x="-18" y="-6" width="36" height="24" rx="6" fill="#fff" />
            <path d="M-8 6 H8 M-8 12 H3" stroke="#006425" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

interface Props {
  src?: string;
  alt: string;
  /** Sert à choisir l'illustration de secours (nom du produit). */
  produit: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

export default function ProductCover({ src, alt, produit, sizes = '(max-width: 768px) 100vw, 33vw', className = '', priority }: Props) {
  const [echec, setEchec] = useState(false);
  if (!src || echec) {
    return (
      <div className="absolute inset-0" role="img" aria-label={alt}>
        <Illustration type={detecter(produit)} />
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} onError={() => setEchec(true)} className={`object-cover ${className}`} />;
}

/** Pictogramme carré d'un produit (tuiles de choix, pas de photo nécessaire). */
export function PictoProduit({ produit, className = '' }: { produit: string; className?: string }) {
  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl ${className}`}>
      <Illustration type={detecter(produit)} />
    </div>
  );
}
