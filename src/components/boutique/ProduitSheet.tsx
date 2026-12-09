'use client';

import React, { useState } from 'react';
import Icon from '@/components/Icon';
import Sheet from '@/components/chaine/Sheet';
import { PictoProduit } from '@/components/ProductCover';
import { toast } from '@/components/Toaster';
import { Lot } from '@/data/chaine';
import { actions } from '@/data/chaineStore';

/** Gérer un produit de sa boutique : changer le prix, ajouter du stock, le retirer de la vente. */
export default function ProduitSheet({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const [prix, setPrix] = useState(lot.prixUnite);
  const [ajout, setAjout] = useState(0);
  const [erreur, setErreur] = useState('');

  const enregistrer = () => {
    const changements: { prixUnite?: number; ajouterUnites?: number } = {};
    if (prix !== lot.prixUnite) changements.prixUnite = prix;
    if (ajout > 0) changements.ajouterUnites = ajout;
    if (Object.keys(changements).length === 0) return onClose();
    const r = actions.majLot(lot.id, changements);
    if (!r.ok) return setErreur(r.erreur);
    toast('Produit mis à jour');
    onClose();
  };

  const retirer = () => {
    if (!window.confirm(`Retirer « ${lot.produit} » de la vente ?`)) return;
    const r = actions.majLot(lot.id, { retirerDeLaVente: true });
    if (!r.ok) return setErreur(r.erreur);
    toast('Produit retiré de la vente');
    onClose();
  };

  return (
    <Sheet titre={lot.produit} onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-2xl bg-foam p-3">
          <div className="w-24 shrink-0"><PictoProduit produit={lot.produit} /></div>
          <div className="min-w-0">
            <p className="font-semibold text-ink leading-snug">{lot.titre}</p>
            <p className="text-sm text-ink-soft">{lot.disponiblesUnites} {lot.unite} disponibles · {lot.code}</p>
          </div>
        </div>

        <label className="block">
          <span className="label">Prix par {lot.unite} (FCFA)</span>
          <input className="field !text-2xl !font-semibold" type="number" inputMode="numeric" min={1} value={prix || ''} onChange={(e) => setPrix(Math.max(0, Math.floor(Number(e.target.value))))} />
        </label>

        <div>
          <span className="label">Ajouter du stock</span>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setAjout((a) => Math.max(0, a - 10))} aria-label="Moins" className="w-14 h-14 rounded-full border-2 border-ocean text-ocean flex items-center justify-center cursor-pointer"><Icon name="remove" className="!text-[1.6rem]" /></button>
            <p className="flex-1 text-center font-display text-3xl font-semibold text-ink">+{ajout} <span className="text-base font-sans text-ink-soft">{lot.unite}</span></p>
            <button type="button" onClick={() => setAjout((a) => a + 10)} aria-label="Plus" className="w-14 h-14 rounded-full bg-ocean text-white flex items-center justify-center cursor-pointer"><Icon name="add" className="!text-[1.6rem]" /></button>
          </div>
        </div>

        {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
        <button type="button" onClick={enregistrer} className="btn btn-primary w-full !py-4 !text-lg cursor-pointer">Enregistrer</button>
        <button type="button" onClick={retirer} className="btn btn-outline w-full !text-rose-700 !border-rose-300 cursor-pointer"><Icon name="delete" className="!text-[1.2rem]" /> Retirer de la vente</button>
      </div>
    </Sheet>
  );
}
