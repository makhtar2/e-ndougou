'use client';

import React, { useState } from 'react';
import Icon from '@/components/Icon';
import Sheet from '@/components/chaine/Sheet';
import { toast } from '@/components/Toaster';
import { COULEURS_BOUTIQUE, CouleurBoutique, EMBLEMES, Profil, RETRAITS, boutiqueParDefaut, degrade } from '@/data/chaine';
import { actions } from '@/data/chaineStore';

/** Personnaliser sa boutique : nom, couleur, emblème, lieux de retrait. Pas de mise en page à faire. */
export default function BoutiqueEditeur({ moi, onClose }: { moi: Profil; onClose: () => void }) {
  const b = moi.boutique ?? boutiqueParDefaut(moi);
  const [nom, setNom] = useState(b.nom);
  const [description, setDescription] = useState(b.description);
  const [couleur, setCouleur] = useState<CouleurBoutique>(b.couleur);
  const [embleme, setEmbleme] = useState(b.embleme);
  const [retrait, setRetrait] = useState<string[]>(b.retrait);
  const [horaires, setHoraires] = useState(b.horaires);
  const [erreur, setErreur] = useState('');

  const basculer = (lieu: string) => setRetrait((r) => (r.includes(lieu) ? r.filter((x) => x !== lieu) : [...r, lieu]));

  const enregistrer = () => {
    const r = actions.majBoutique({ nom, description, couleur, embleme, retrait, horaires });
    if (!r.ok) return setErreur(r.erreur);
    toast('Boutique mise à jour');
    onClose();
  };

  return (
    <Sheet titre="Ma boutique" onClose={onClose} large>
      <div className="space-y-6">
        <div className="rounded-3xl p-5 text-white flex items-center gap-4" style={{ background: degrade(COULEURS_BOUTIQUE[couleur].hex) }} aria-hidden="true">
          <span className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><Icon name={embleme} className="!text-[1.9rem]" /></span>
          <div className="min-w-0">
            <p className="font-display text-xl font-semibold leading-tight truncate">{nom || 'Nom de la boutique'}</p>
            <p className="text-sm text-white/80 truncate">{moi.commune}</p>
          </div>
        </div>

        <label className="block"><span className="label">Nom de la boutique</span><input className="field" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={60} /></label>
        <label className="block"><span className="label">Présentation (2 phrases)</span><textarea className="field !min-h-24" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={280} placeholder="Ce que vous vendez, depuis quand, ce qui fait votre qualité" /></label>

        <fieldset>
          <legend className="label">Couleur</legend>
          <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Couleur de la boutique">
            {(Object.keys(COULEURS_BOUTIQUE) as CouleurBoutique[]).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={couleur === k} aria-label={COULEURS_BOUTIQUE[k].label} onClick={() => setCouleur(k)} className={`w-12 h-12 rounded-full flex items-center justify-center cursor-pointer ring-offset-2 ${couleur === k ? 'ring-4 ring-ink/40' : 'ring-0'}`} style={{ background: degrade(COULEURS_BOUTIQUE[k].hex) }}>
                {couleur === k && <Icon name="check" className="!text-[1.4rem] text-white" />}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Image de la boutique</legend>
          <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Emblème">
            {EMBLEMES.map((e) => (
              <button key={e} type="button" role="radio" aria-checked={embleme === e} aria-label={e} onClick={() => setEmbleme(e)} className={`w-14 h-14 rounded-2xl flex items-center justify-center cursor-pointer border-2 ${embleme === e ? 'border-ocean bg-lagoon-soft text-ocean' : 'border-ink/10 bg-white text-ink-soft'}`}>
                <Icon name={e} className="!text-[1.6rem]" />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Où vos clients viennent-ils chercher leur commande ?</legend>
          <div className="space-y-2">
            {RETRAITS.map((l) => (
              <label key={l} className="flex items-center gap-3 min-h-12 px-4 rounded-2xl border-2 border-ink/10 bg-white cursor-pointer has-[:checked]:border-ocean has-[:checked]:bg-lagoon-soft">
                <input type="checkbox" className="w-5 h-5 accent-ocean" checked={retrait.includes(l)} onChange={() => basculer(l)} />
                <span className="font-medium text-ink">{l}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block"><span className="label">Horaires</span><input className="field" value={horaires} onChange={(e) => setHoraires(e.target.value)} maxLength={80} placeholder="Ex : Tous les jours, 8 h à 18 h" /></label>

        {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
        <button type="button" onClick={enregistrer} className="btn btn-primary w-full !py-4 !text-lg cursor-pointer"><Icon name="check_circle" className="!text-[1.3rem]" /> Enregistrer</button>
      </div>
    </Sheet>
  );
}
