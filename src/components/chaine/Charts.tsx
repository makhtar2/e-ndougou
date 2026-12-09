import React from 'react';
import { Serie } from '@/data/chaine';

const compact = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace('.0', '')} M` : n >= 1000 ? `${Math.round(n / 1000)} k` : String(n));

/** Histogramme mensuel en SVG (accessible : résumé texte + valeurs lisibles). */
export function BarChart({ data, titre, unite }: { data: Serie[]; titre: string; unite: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const H = 140;
  const total = data.reduce((t, d) => t + d.value, 0);
  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${data.length * 56} ${H + 28}`} role="img" aria-label={`${titre} : ${data.map((d) => `${d.label} ${d.value.toLocaleString('fr-FR')} ${unite}`).join(', ')}`} className="w-full h-auto overflow-visible">
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1="0" x2={data.length * 56} y1={H - H * g} y2={H - H * g} stroke="currentColor" className="text-ink/10" strokeDasharray="3 4" />
        ))}
        {data.map((d, i) => {
          const h = (d.value / max) * (H - 18);
          const last = i === data.length - 1;
          return (
            <g key={d.label + i} transform={`translate(${i * 56 + 8}, 0)`}>
              <rect x="0" y={H - h} width="40" height={Math.max(h, 2)} rx="8" className={last ? 'fill-ocean' : 'fill-lagoon/60'} />
              {d.value > 0 && (
                <text x="20" y={H - h - 6} textAnchor="middle" className="fill-ink-soft" fontSize="10" fontWeight="600">
                  {compact(d.value)}
                </text>
              )}
              <text x="20" y={H + 18} textAnchor="middle" className="fill-ink-faint" fontSize="11">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">Total sur la période : {total.toLocaleString('fr-FR')} {unite}</figcaption>
    </figure>
  );
}

/** Classement horizontal (parts relatives). */
export function HBars({ data, suffix = '' }: { data: { label: string; value: number }[]; suffix?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (data.length === 0) return <p className="text-sm text-ink-faint">Pas encore de données.</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <div className="flex justify-between gap-3 text-sm mb-1">
            <span className="text-ink truncate">{d.label}</span>
            <strong className="text-ink shrink-0">{compact(d.value)}{suffix}</strong>
          </div>
          <div className="h-2.5 rounded-full bg-foam overflow-hidden">
            <div className="h-full rounded-full bg-ocean" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
