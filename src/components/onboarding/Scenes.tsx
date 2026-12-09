import React from 'react';

/** Illustrations de l'introduction : paysage de la Vallée, dessiné en SVG aux couleurs de la marque. */

const Fond = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 320 260" className="w-full h-full" role="img" aria-hidden="true">
    <defs>
      <clipPath id="cadre"><rect width="320" height="260" rx="28" /></clipPath>
    </defs>
    <g clipPath="url(#cadre)">
      <rect width="320" height="260" fill="#e3f3f6" />
      <circle cx="250" cy="62" r="30" fill="#f2a516" />
      <circle cx="250" cy="62" r="46" fill="#f2a516" opacity=".16" />
      {/* fleuve */}
      <path d="M0 150 C60 135 110 165 170 150 S280 135 320 148 V190 H0Z" fill="#9cc7d8" />
      <path d="M0 162 C60 150 110 178 170 163 S280 150 320 160" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" />
      {/* rizières */}
      <path d="M0 185 H320 V260 H0Z" fill="#0e8a9c" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M-20 ${200 + i * 16} L340 ${192 + i * 16}`} stroke="#0a5c7a" strokeOpacity=".35" strokeWidth="3" strokeDasharray="2 9" />
      ))}
      {children}
    </g>
  </svg>
);

export function SceneVente() {
  return (
    <Fond>
      <g transform="translate(92 118)">
        <path d="M0 40 Q0 0 40 0 Q80 0 80 40 V92 Q80 104 68 104 H12 Q0 104 0 92Z" fill="#c9a36a" />
        <path d="M18 18 H62" stroke="#7a5230" strokeWidth="5" strokeLinecap="round" />
        <rect x="6" y="46" width="68" height="28" rx="8" fill="#fff" />
        <text x="40" y="65" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0a5c7a">10 500 F</text>
      </g>
      <g transform="translate(206 150)">
        <path d="M0 0 V54" stroke="#7a5230" strokeWidth="4" strokeLinecap="round" />
        <path d="M0 6 Q22 -8 34 10 Q14 20 0 6Z" fill="#0a5c7a" />
        <path d="M0 22 Q-22 8 -34 26 Q-14 36 0 22Z" fill="#0a5c7a" />
      </g>
    </Fond>
  );
}

export function SceneChaine() {
  const noeuds = [
    { x: 46, label: 'Champ', c: '#0a5c7a' },
    { x: 130, label: 'Usine', c: '#7a5230' },
    { x: 214, label: 'Camion', c: '#f2a516' },
    { x: 288, label: 'Marché', c: '#0a3d1e' },
  ];
  return (
    <Fond>
      <path d="M46 96 H288" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 12" />
      {noeuds.map((n) => (
        <g key={n.label}>
          <circle cx={n.x} cy="96" r="24" fill={n.c} />
          <circle cx={n.x} cy="96" r="9" fill="#fff" />
          <text x={n.x} y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#20261e">{n.label}</text>
        </g>
      ))}
      <g transform="translate(112 168)">
        <path d="M48 0 L92 14 V42 Q92 66 48 84 Q4 66 4 42 V14Z" fill="#fff" stroke="#0a5c7a" strokeWidth="3" />
        <path d="M30 42 L44 56 L68 30" fill="none" stroke="#0a5c7a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Fond>
  );
}

export function SceneVoix() {
  return (
    <Fond>
      <g transform="translate(160 112)">
        {[58, 42, 28].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke="#f2a516" strokeWidth="3" opacity={0.25 + i * 0.25} />
        ))}
        <circle r="24" fill="#f2a516" />
        <rect x="-7" y="-14" width="14" height="22" rx="7" fill="#3a1405" />
        <path d="M-13 2 Q-13 15 0 15 Q13 15 13 2 M0 15 V22" fill="none" stroke="#3a1405" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <g transform="translate(24 188)">
        <rect width="272" height="48" rx="24" fill="#fff" />
        <text x="136" y="30" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0a5c7a">« Dama am 50 saaku soble ci Podor »</text>
      </g>
    </Fond>
  );
}

export function SceneQr() {
  const cells = [
    [1,1,1,0,1,1,1],[1,0,1,0,1,0,1],[1,1,1,0,1,1,1],[0,0,0,1,0,0,0],[1,1,0,1,1,0,1],[0,1,1,0,0,1,0],[1,0,1,1,1,0,1],
  ];
  return (
    <Fond>
      <g transform="translate(96 62)">
        <rect width="128" height="128" rx="18" fill="#fff" />
        <g transform="translate(16 16)">
          {cells.flatMap((row, y) => row.map((v, x) => (v ? <rect key={`${x}-${y}`} x={x * 13.7} y={y * 13.7} width="12" height="12" rx="2.5" fill="#0a3d1e" /> : null)))}
        </g>
      </g>
      <g transform="translate(70 206)">
        <rect width="180" height="34" rx="17" fill="#0a5c7a" />
        <text x="90" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" letterSpacing="1">WAL-26-0101</text>
      </g>
    </Fond>
  );
}
