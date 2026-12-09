'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import ProductCover from '@/components/ProductCover';
import AjoutProduit from '@/components/boutique/AjoutProduit';
import BoutiqueEditeur from '@/components/boutique/BoutiqueEditeur';
import PartagerBoutique from '@/components/boutique/PartagerBoutique';
import ProduitSheet from '@/components/boutique/ProduitSheet';
import { NoteCompacte } from '@/components/Etoiles';
import { COULEURS_BOUTIQUE, ChaineState, Lot, Profil, boutiqueParDefaut, fcfa, noteDe, degrade } from '@/data/chaine';

/** Carte d'identité de la boutique : couleur, emblème, nom, note. */
export function BandeauBoutique({ moi, state }: { moi: Profil; state: ChaineState }) {
  const b = moi.boutique ?? boutiqueParDefaut(moi);
  const note = noteDe(state, moi.id);
  return (
    <div className="rounded-3xl p-5 sm:p-6 text-white flex items-center gap-4" style={{ background: degrade(COULEURS_BOUTIQUE[b.couleur].hex) }}>
      <span className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><Icon name={b.embleme} className="!text-[2.2rem]" /></span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-2xl font-semibold leading-tight truncate">{b.nom}</h2>
        <p className="text-white/85 text-sm truncate">{moi.commune} · retrait {b.retrait.join(', ').toLowerCase()}</p>
        <div className="mt-1 [&_*]:!text-white/90"><NoteCompacte {...note} /></div>
      </div>
    </div>
  );
}

export default function MaBoutique({ state, moi }: { state: ChaineState; moi: Profil }) {
  const [ajout, setAjout] = useState(false);
  const [edition, setEdition] = useState(false);
  const [produit, setProduit] = useState<Lot | null>(null);
  const b = moi.boutique ?? boutiqueParDefaut(moi);
  const mesLots = state.lots.filter((l) => l.vendeurId === moi.id);
  const enVente = mesLots.filter((l) => l.disponiblesUnites > 0);
  const epuises = mesLots.filter((l) => l.disponiblesUnites === 0);

  return (
    <div className="space-y-5">
      <BandeauBoutique moi={moi} state={state} />

      <section className="card !rounded-3xl p-5 space-y-4" aria-label="Faire connaître ma boutique">
        <div>
          <h2 className="font-semibold text-ink">Faire connaître ma boutique</h2>
          <p className="text-sm text-ink-soft">Envoyez le lien à vos clients : ils commandent directement chez vous.</p>
        </div>
        <PartagerBoutique boutique={b} />
        <div className="flex flex-wrap gap-2.5">
          <Link href={`/b/${b.slug}`} className="btn btn-outline !py-2.5 !text-sm"><Icon name="storefront" className="!text-[1.1rem]" /> Voir ma boutique comme un client</Link>
          <button type="button" onClick={() => setEdition(true)} className="btn btn-outline !py-2.5 !text-sm cursor-pointer"><Icon name="spa" className="!text-[1.1rem]" /> Modifier ma boutique</button>
        </div>
      </section>

      <section aria-label="Mes produits" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-ink">Mes produits <span className="text-ink-faint text-lg">({enVente.length})</span></h2>
          <button type="button" onClick={() => setAjout(true)} className="btn btn-primary !py-2.5 !px-5 !text-sm cursor-pointer"><Icon name="add" className="!text-[1.2rem]" /> Ajouter</button>
        </div>

        {mesLots.length === 0 ? (
          <button type="button" onClick={() => setAjout(true)} className="w-full rounded-3xl border-2 border-dashed border-ocean/40 bg-lagoon-soft p-8 text-center space-y-2 cursor-pointer hover:bg-lagoon-soft/70">
            <span className="w-14 h-14 mx-auto rounded-full bg-ocean text-white flex items-center justify-center"><Icon name="add" className="!text-[1.8rem]" /></span>
            <strong className="block text-lg text-ink">Ajoutez votre premier produit</strong>
            <span className="block text-sm text-ink-soft">4 gestes, sans écrire. Votre boutique est déjà ouverte.</span>
          </button>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[...enVente, ...epuises].map((l) => {
              const vendu = l.stockUnites - l.disponiblesUnites;
              const pct = l.stockUnites ? Math.round((vendu / l.stockUnites) * 100) : 0;
              return (
                <li key={l.id}>
                  <button type="button" onClick={() => setProduit(l)} className={`card !rounded-2xl w-full p-3 flex gap-3.5 text-left cursor-pointer ${l.disponiblesUnites === 0 ? 'opacity-60' : ''}`}>
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-lagoon-soft shrink-0"><ProductCover src={l.image} alt="" produit={l.produit} sizes="80px" /></div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="font-semibold text-ink leading-snug line-clamp-2">{l.titre}</p>
                      <p className="text-ocean font-semibold">{fcfa(l.prixUnite)} <span className="text-xs font-normal text-ink-faint">/ {l.unite}</span></p>
                      {l.disponiblesUnites === 0 ? (
                        <p className="text-xs font-semibold text-rose-700">Épuisé ou retiré de la vente</p>
                      ) : (
                        <div>
                          <div className="flex justify-between text-xs text-ink-soft mb-1"><span>{l.disponiblesUnites} {l.unite} restants</span><span>{pct} % vendu</span></div>
                          <div className="h-1.5 rounded-full bg-foam overflow-hidden"><div className="h-full bg-ocean rounded-full" style={{ width: `${pct}%` }} /></div>
                        </div>
                      )}
                    </div>
                    <Icon name="more_vert" className="text-ink-faint shrink-0 self-start" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {ajout && <AjoutProduit moi={moi} onClose={() => setAjout(false)} />}
      {edition && <BoutiqueEditeur moi={moi} onClose={() => setEdition(false)} />}
      {produit && <ProduitSheet lot={produit} onClose={() => setProduit(null)} />}
    </div>
  );
}
