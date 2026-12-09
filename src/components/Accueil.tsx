'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/Icon';
import ProductCover from '@/components/ProductCover';
import type { Famille } from '@/data/catalogue';
import { boutiquesDe, profilDe } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';

/** Demande au marché (plus bas sur la page) d'afficher une famille, puis y descend. */
export function montrerFamille(famille: Famille) {
  window.dispatchEvent(new CustomEvent<Famille>('endougou-famille', { detail: famille }));
  document.getElementById('marche')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

const RACCOURCIS: { label: string; icon: string; ton: string; famille?: Famille; href?: string }[] = [
  { label: 'Poisson frais', icon: 'set_meal', ton: 'bg-coral text-[#3a1405]', famille: 'PECHE' },
  { label: 'Du champ', icon: 'agriculture', ton: 'bg-[#d8f2e2] text-[#1d6b45]', famille: 'AGRICOLE' },
  { label: 'Transformés', icon: 'inventory_2', ton: 'bg-dune-soft text-dune', famille: 'TRANSFORME' },
  { label: 'Carte', icon: 'map', ton: 'bg-lagoon-soft text-ocean', href: '/carte' },
  { label: 'Vendre', icon: 'storefront', ton: 'bg-abyss text-white', href: '/vendre' },
];

/** Page d'accueil E-Ndougou : bandeau « océan », raccourcis ronds, arrivage de poisson du jour. */
export default function Accueil() {
  const { state, moi } = useChaine();
  const arrivages = state.lots.filter((l) => l.categorie === 'POISSONS' && l.disponiblesUnites > 0).slice(0, 12);
  const nbBoutiques = boutiquesDe(state).length;
  const prenom = moi?.nom.split(' ')[0];

  return (
    <div className="space-y-9">
      {/* ─── BANDEAU ─── */}
      <section className="vague-bas relative overflow-hidden bg-abyss text-white -mx-4 sm:-mx-6 md:-mx-8 lg:mx-0 lg:rounded-[2.25rem] px-5 sm:px-8 lg:px-12 pt-[max(1.25rem,env(safe-area-inset-top))] lg:pt-12 pb-14 lg:pb-16">
        <svg viewBox="0 0 200 120" className="absolute -right-10 top-10 w-72 sm:w-[26rem] opacity-[0.07] pointer-events-none" aria-hidden="true">
          <path d="M10 60 C40 10 120 4 160 50 L196 22 L188 60 L196 98 L160 70 C120 116 40 110 10 60Z" fill="#fff" />
        </svg>

        <div className="lg:hidden flex items-center justify-between mb-8">
          <span className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={40} height={40} priority className="w-10 h-10 rounded-xl" />
            <span className="font-display text-xl font-extrabold tracking-tight">E-Ndougou</span>
          </span>
          <Link href="/service-client" className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white/10 text-sm font-bold">
            <Icon name="support_agent" className="!text-[1.1rem]" />
            Aide
          </Link>
        </div>

        <div className="relative max-w-2xl space-y-5">
          <p className="text-sm font-bold text-lagoon-light">Nanga def{prenom ? `, ${prenom}` : ''} !</p>
          <h1 className="h-display text-[2.4rem] leading-[1] sm:text-6xl">
            Le <span className="text-coral">poisson du matin</span>,<br className="hidden sm:block" /> les produits du champ.
          </h1>
          <p className="text-white/75 text-base sm:text-lg max-w-xl">
            Achetez en direct aux pêcheurs de Guet Ndar et aux producteurs du fleuve. Vous retirez sur place, vous payez par Wave ou Orange Money.
          </p>
          <ul className="flex flex-wrap gap-2 text-[13px] font-bold">
            <li className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/10"><Icon name="set_meal" className="!text-[1.05rem] text-coral" />{arrivages.length} arrivages de poisson</li>
            <li className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/10"><Icon name="storefront" className="!text-[1.05rem] text-lagoon-light" />{nbBoutiques} boutiques</li>
            <li className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/10"><Icon name="location_on" className="!text-[1.05rem] text-lagoon-light" />Retrait sur place</li>
          </ul>
          <div className="hidden lg:flex gap-3 pt-2">
            <button type="button" onClick={() => montrerFamille('PECHE')} className="btn btn-coral cursor-pointer">
              <Icon name="set_meal" className="!text-[1.2rem]" /> Voir le poisson du jour
            </button>
            <Link href="/vendre" className="btn !bg-white/10 !text-white hover:!bg-white/15">
              <Icon name="storefront" className="!text-[1.1rem]" /> Ouvrir ma boutique
            </Link>
          </div>
        </div>
      </section>

      {/* ─── RACCOURCIS ─── */}
      <nav aria-label="Raccourcis" className="-mt-4">
        <ul className="grid grid-cols-5 gap-2 sm:gap-4 max-w-xl">
          {RACCOURCIS.map((r) => {
            const contenu = (
              <>
                <span className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[1.4rem] flex items-center justify-center shadow-[0_3px_0_rgba(7,46,64,0.12)] ${r.ton}`}>
                  <Icon name={r.icon} className="!text-[1.6rem]" />
                </span>
                <span className="text-[11.5px] sm:text-xs font-bold text-ink text-center leading-tight">{r.label}</span>
              </>
            );
            const cls = 'w-full flex flex-col items-center gap-1.5 active:scale-95 transition-transform cursor-pointer';
            return (
              <li key={r.label}>
                {r.href ? <Link href={r.href} className={cls}>{contenu}</Link> : <button type="button" onClick={() => montrerFamille(r.famille!)} className={cls}>{contenu}</button>}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ─── ARRIVAGE DU JOUR ─── */}
      {arrivages.length > 0 && (
        <section aria-labelledby="arrivage-titre" className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div className="space-y-2">
              <span className="eyebrow">Arrivage du jour</span>
              <h2 id="arrivage-titre" className="h-display text-2xl sm:text-3xl text-ink">Pêché ce matin</h2>
            </div>
            <button type="button" onClick={() => montrerFamille('PECHE')} className="text-sm font-bold text-ocean inline-flex items-center gap-1 min-h-10 cursor-pointer">
              Tout voir <Icon name="arrow_forward" className="!text-[1rem]" />
            </button>
          </div>
          <ul className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 pb-2">
            {arrivages.map((l) => {
              const vendeur = profilDe(state, l.vendeurId);
              const href = vendeur?.boutique ? `/b/${vendeur.boutique.slug}` : '/marche';
              return (
                <li key={l.id} className="snap-start shrink-0 w-[11.5rem] sm:w-52">
                  <Link href={href} className="card block p-2 h-full">
                    <div className="relative aspect-square rounded-[1.15rem] overflow-hidden bg-lagoon-soft">
                      <ProductCover src={l.image} alt={l.titre} produit={l.produit} sizes="208px" />
                      <span className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-coral text-[#3a1405] text-[11px] font-extrabold">Frais</span>
                    </div>
                    <div className="px-1.5 pt-2.5 pb-1 space-y-1">
                      <p className="font-display font-bold text-ink leading-tight line-clamp-1">{l.produit}</p>
                      <p className="text-ocean font-extrabold">
                        {l.prixUnite.toLocaleString('fr-FR')} F <span className="text-ink-faint font-semibold text-xs">/ {l.unite}</span>
                      </p>
                      <p className="text-xs text-ink-soft flex items-center gap-1 truncate">
                        <Icon name="sailing" className="!text-[0.95rem] text-lagoon shrink-0" />
                        <span className="truncate">{vendeur?.boutique?.nom ?? vendeur?.nom ?? l.commune}</span>
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
