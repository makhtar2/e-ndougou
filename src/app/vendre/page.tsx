'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Onboarding from '@/components/chaine/Onboarding';
import AjoutProduit from '@/components/boutique/AjoutProduit';
import PartagerBoutique from '@/components/boutique/PartagerBoutique';
import { ROLE_META, boutiqueParDefaut, estVendeur, nomAffiche } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';

export default function VendrePage() {
  const { state, moi } = useChaine();
  const [ouvert, setOuvert] = useState(false);
  const peutVendre = moi && estVendeur(moi.role);
  const mesLots = moi ? state.lots.filter((l) => l.vendeurId === moi.id) : [];

  return (
    <div className="bg-foam field-pattern py-10 sm:py-14 px-4 sm:px-6 min-h-[70dvh]">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="space-y-3">
          <span className="eyebrow">Ouvrir ma boutique</span>
          <h1 className="h-display text-3xl sm:text-4xl text-ink text-balance">Votre boutique, prête en 2 minutes</h1>
          <p className="text-base text-ink-soft leading-relaxed">
            Vous créez votre compte une fois, la boutique s’ouvre toute seule. Ensuite, ajouter un produit se fait en touchant l’image, la quantité et le prix.
          </p>
        </header>

        <div className="bg-coral-soft border border-coral/40 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-ink">Au champ ou pressé&nbsp;?</h2>
            <p className="text-sm text-ink-soft">Dites à WALIA ce que vous vendez, en wolof ou en français : le produit est ajouté pour vous.</p>
          </div>
          <button type="button" onClick={() => window.dispatchEvent(new Event('open-walo-voice'))} className="btn btn-coral shrink-0 cursor-pointer">
            <Icon name="mic" className="!text-[1.2rem]" /> Parler
          </button>
        </div>

        {!moi ? (
          <div className="card !rounded-3xl p-5 sm:p-7 space-y-4">
            <p className="flex items-start gap-2 text-sm text-ink-soft"><Icon name="info" className="!text-[1.2rem] text-ocean shrink-0 mt-0.5" /> Créez votre compte en 30 secondes : produits agricoles ou transformés. Votre boutique s’ouvre aussitôt.</p>
            <Onboarding />
          </div>
        ) : !peutVendre ? (
          <div className="card !rounded-3xl p-6 text-center space-y-3">
            <p className="text-ink-soft">Vous êtes connecté en tant que <strong className="text-ink">{ROLE_META[moi.role].label}</strong>. Pour vendre, utilisez un profil vendeur.</p>
            <Link href="/espace" className="btn btn-primary">Changer de profil</Link>
          </div>
        ) : (
          <div className="card !rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="flex items-center gap-3">
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${ROLE_META[moi.role].tone}`}><Icon name={ROLE_META[moi.role].icon} className="!text-[1.5rem]" /></span>
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{nomAffiche(moi)}</p>
                <p className="text-sm text-ink-soft">{ROLE_META[moi.role].label} · {moi.commune} · {moi.telephone}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-lagoon-soft p-4 space-y-3">
              <p className="text-sm font-semibold text-ink">Ma boutique : {(moi.boutique ?? boutiqueParDefaut(moi)).nom}</p>
              <PartagerBoutique boutique={moi.boutique ?? boutiqueParDefaut(moi)} />
            </div>
            <button type="button" onClick={() => setOuvert(true)} className="btn btn-primary w-full !py-4 !text-base cursor-pointer"><Icon name="add" className="!text-[1.3rem]" /> Ajouter un produit</button>
            {mesLots.length > 0 && (
              <p className="text-sm text-ink-soft text-center">Vous avez {mesLots.length} produit{mesLots.length > 1 ? 's' : ''} en ligne · <Link href="/espace" className="font-semibold text-ocean hover:underline">gérer ma boutique</Link></p>
            )}
          </div>
        )}
      </div>
      {ouvert && moi && <AjoutProduit moi={moi} onClose={() => setOuvert(false)} />}
    </div>
  );
}
