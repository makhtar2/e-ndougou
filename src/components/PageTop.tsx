import React from 'react';

interface PageTopProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

/** Titre de page façon app : remplace l'ancien header et les grosses bannières. */
export default function PageTop({ eyebrow, title, subtitle, actions }: PageTopProps) {
  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
      <div className="space-y-2 max-w-2xl">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="h-display text-3xl sm:text-4xl text-ink text-balance">{title}</h1>
        {subtitle && <p className="text-base text-ink-soft leading-relaxed">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}
