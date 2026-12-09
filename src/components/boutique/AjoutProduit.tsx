'use client';

import React, { useMemo, useState } from 'react';
import Icon from '@/components/Icon';
import Sheet from '@/components/chaine/Sheet';
import { PictoProduit } from '@/components/ProductCover';
import { toast } from '@/components/Toaster';
import { FAMILLES, Famille, PRODUITS_TYPES, ProduitType, produitType } from '@/data/catalogue';
import { CATEGORIES_AUTORISEES, Profil, UNITES_VENTE, fcfa } from '@/data/chaine';
import { actions } from '@/data/chaineStore';

type Etape = 'produit' | 'quantite' | 'prix' | 'recap';
const ORDRE: Etape[] = ['produit', 'quantite', 'prix', 'recap'];
const TITRES: Record<Etape, string> = { produit: 'Quel produit vendez-vous ?', quantite: 'Quelle quantité ?', prix: 'À quel prix ?', recap: 'Tout est bon ?' };

export interface PreRemplissage {
  cle?: string;
  unites?: number;
  prix?: number;
}

/**
 * Ajouter un produit en 4 gestes, sans rien taper : on touche l'image, on règle la quantité, on valide le prix conseillé.
 * WALIA peut pré-remplir les trois réponses à la voix (`initial`).
 */
export default function AjoutProduit({ moi, onClose, initial }: { moi: Profil; onClose: () => void; initial?: PreRemplissage }) {
  const depart: ProduitType | null = initial?.cle ? produitType(initial.cle) : null;
  const [etape, setEtape] = useState<Etape>(depart ? 'recap' : 'produit');
  const [type, setType] = useState<ProduitType | null>(depart);
  const [famille, setFamille] = useState<Famille>(depart?.famille ?? 'AGRICOLE');
  const [autreNom, setAutreNom] = useState('');
  const [categorie, setCategorie] = useState(depart?.categorie ?? CATEGORIES_AUTORISEES[0]);
  const [unite, setUnite] = useState(depart?.unite ?? 'kg');
  const [unites, setUnites] = useState(initial?.unites ?? depart?.quantites[1] ?? 50);
  const [prix, setPrix] = useState(initial?.prix ?? depart?.prix ?? 0);
  const [erreur, setErreur] = useState('');

  const index = ORDRE.indexOf(etape);
  const estAutre = type?.cle === 'autre';
  const nomProduit = estAutre ? autreNom.trim() : type?.nom ?? '';
  const horsFourchette = type && prix > 0 && (prix < type.min || prix > type.max);
  const total = unites * prix;

  const choisir = (t: ProduitType) => {
    setType(t);
    setUnite(t.unite);
    setCategorie(t.cle === 'autre' && famille === 'TRANSFORME' ? 'TRANSFORMÉS' : t.cle === 'autre' && famille === 'PECHE' ? 'POISSONS' : t.categorie);
    setPrix(t.prix);
    setUnites(t.quantites[1]);
    setErreur('');
    if (t.cle !== 'autre') setEtape('quantite');
  };

  const suivant = () => {
    setErreur('');
    if (etape === 'produit') {
      if (!type) return setErreur('Touchez une image pour choisir.');
      if (estAutre && nomProduit.length < 3) return setErreur('Écrivez le nom du produit.');
    }
    if (etape === 'quantite' && unites < 1) return setErreur('Indiquez au moins 1.');
    if (etape === 'prix' && prix < 1) return setErreur('Indiquez un prix.');
    setEtape(ORDRE[Math.min(index + 1, ORDRE.length - 1)]);
  };

  const publier = () => {
    if (!type) return;
    const titre = `${nomProduit} de ${moi.commune}`;
    const r = actions.publierLot({ titre, produit: nomProduit, categorie, unite, unites, prixUnite: prix, stockage: 'Sur place', commune: moi.commune });
    if (!r.ok) return setErreur(r.erreur);
    toast(`${nomProduit} est en vente dans votre boutique`);
    onClose();
  };

  const pas = useMemo(() => (type ? Math.max(1, Math.round(type.quantites[0] / 2)) : 1), [type]);

  return (
    <Sheet titre="Ajouter un produit" onClose={onClose} large>
      <div className="space-y-6">
        <ol className="flex gap-1.5" aria-label={`Étape ${index + 1} sur 4`}>
          {ORDRE.map((e, i) => (
            <li key={e} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= index ? 'bg-ocean' : 'bg-ink/10'}`} />
          ))}
        </ol>

        <div className="flex items-center gap-2">
          {index > 0 && (
            <button type="button" onClick={() => setEtape(ORDRE[index - 1])} aria-label="Étape précédente" className="w-11 h-11 -ml-2 rounded-full hover:bg-foam flex items-center justify-center cursor-pointer">
              <Icon name="arrow_back" className="!text-[1.4rem]" />
            </button>
          )}
          <h3 className="font-display text-2xl font-semibold text-ink">{TITRES[etape]}</h3>
        </div>

        {etape === 'produit' && (
          <div className="space-y-4">
            <div role="tablist" aria-label="Type de produit" className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-foam">
              {FAMILLES.map((f) => (
                <button key={f.key} type="button" role="tab" aria-selected={famille === f.key} onClick={() => { setFamille(f.key); setType(null); }} className={`min-h-12 rounded-xl text-sm font-semibold cursor-pointer ${famille === f.key ? 'bg-ocean text-white shadow' : 'text-ink-soft'}`}>{f.label}</button>
              ))}
            </div>
            <ul className="grid grid-cols-3 gap-2.5">
              {PRODUITS_TYPES.filter((t) => t.cle === 'autre' || t.famille === famille).map((t) => (
                <li key={t.cle}>
                  <button type="button" onClick={() => choisir(t)} aria-pressed={type?.cle === t.cle} className={`w-full rounded-2xl border-2 p-1.5 text-center cursor-pointer active:scale-95 transition-all ${type?.cle === t.cle ? 'border-ocean bg-lagoon-soft' : 'border-transparent bg-white hover:border-ocean/40'} shadow-sm`}>
                    {t.cle === 'autre' ? (
                      <span className="aspect-[4/3] w-full rounded-2xl bg-foam flex items-center justify-center text-ocean"><Icon name="add" className="!text-[2rem]" /></span>
                    ) : (
                      <PictoProduit produit={t.nom} />
                    )}
                    <span className="block text-sm font-semibold text-ink mt-1.5 leading-tight">{t.nom}</span>
                  </button>
                </li>
              ))}
            </ul>
            {estAutre && (
              <div className="space-y-3 rounded-2xl bg-foam p-4">
                <label className="block"><span className="label">Nom du produit</span><input className="field" value={autreNom} onChange={(e) => setAutreNom(e.target.value)} placeholder="Ex : Pastèques de Gandiol" autoFocus /></label>
                <label className="block"><span className="label">Catégorie</span>
                  <select className="field" value={categorie} onChange={(e) => setCategorie(e.target.value as typeof categorie)}>{CATEGORIES_AUTORISEES.map((c) => <option key={c}>{c}</option>)}</select>
                </label>
                <label className="block"><span className="label">Se vend par</span>
                  <select className="field" value={unite} onChange={(e) => setUnite(e.target.value)}>{Object.keys(UNITES_VENTE).map((u) => <option key={u}>{u}</option>)}</select>
                </label>
              </div>
            )}
          </div>
        )}

        {etape === 'quantite' && type && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl bg-foam p-3">
              <div className="w-24 shrink-0"><PictoProduit produit={type.nom} /></div>
              <div><p className="font-semibold text-ink">{nomProduit}</p><p className="text-sm text-ink-soft">Vendu par {unite}</p></div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button type="button" onClick={() => setUnites((u) => Math.max(1, u - pas))} aria-label="Moins" className="w-16 h-16 rounded-full border-2 border-ocean text-ocean flex items-center justify-center cursor-pointer active:scale-90 transition-transform"><Icon name="remove" className="!text-[2rem]" /></button>
              <div className="min-w-[7rem] text-center">
                <input type="number" inputMode="numeric" min={1} value={unites} onChange={(e) => setUnites(Math.max(0, Math.floor(Number(e.target.value))))} aria-label={`Nombre de ${unite}`} className="w-full text-center font-display text-5xl font-semibold text-ink bg-transparent outline-none" />
                <p className="text-sm text-ink-soft">{unite}</p>
              </div>
              <button type="button" onClick={() => setUnites((u) => u + pas)} aria-label="Plus" className="w-16 h-16 rounded-full bg-ocean text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"><Icon name="add" className="!text-[2rem]" /></button>
            </div>
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Quantités courantes">
              {type.quantites.map((q) => (
                <button key={q} type="button" onClick={() => setUnites(q)} aria-pressed={unites === q} className={`min-h-12 px-5 rounded-full text-lg font-semibold cursor-pointer ${unites === q ? 'bg-ocean text-white' : 'bg-white border-2 border-ink/15 text-ink'}`}>{q}</button>
              ))}
            </div>
          </div>
        )}

        {etape === 'prix' && type && (
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <div className="flex items-baseline justify-center gap-2">
                <input type="number" inputMode="numeric" min={1} value={prix || ''} onChange={(e) => setPrix(Math.max(0, Math.floor(Number(e.target.value))))} aria-label={`Prix par ${unite} en FCFA`} className="w-40 text-center font-display text-5xl font-semibold text-ocean bg-transparent outline-none border-b-4 border-lagoon/50 focus:border-ocean" />
                <span className="text-lg font-semibold text-ink-soft">F</span>
              </div>
              <p className="text-ink-soft">pour 1 {unite}</p>
            </div>
            {type.cle !== 'autre' && (
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Prix conseillés">
                {[
                  { l: 'Moins cher', v: Math.round((type.prix * 0.9) / 50) * 50 },
                  { l: 'Prix du marché', v: type.prix },
                  { l: 'Plus cher', v: Math.round((type.prix * 1.1) / 50) * 50 },
                ].map((c) => (
                  <button key={c.l} type="button" onClick={() => setPrix(c.v)} aria-pressed={prix === c.v} className={`min-h-14 px-4 rounded-2xl text-left cursor-pointer ${prix === c.v ? 'bg-ocean text-white' : 'bg-white border-2 border-ink/15 text-ink'}`}>
                    <span className="block text-xs opacity-80">{c.l}</span>
                    <strong className="text-lg">{c.v.toLocaleString('fr-FR')} F</strong>
                  </button>
                ))}
              </div>
            )}
            {horsFourchette && (
              <p role="status" className="flex items-start gap-2 rounded-2xl bg-coral-soft text-coral-deep px-4 py-3 text-sm">
                <Icon name="info" className="!text-[1.2rem] shrink-0 mt-0.5" /> Ce prix est très différent de celui du marché ({type.min.toLocaleString('fr-FR')} à {type.max.toLocaleString('fr-FR')} F). Vérifiez qu’il n’y a pas d’erreur.
              </p>
            )}
          </div>
        )}

        {etape === 'recap' && type && (
          <div className="space-y-5">
            <div className="rounded-3xl border border-ink/10 overflow-hidden">
              <PictoProduit produit={type.nom} className="!rounded-none !aspect-[16/7]" />
              <div className="p-5 space-y-3">
                <div>
                  <p className="font-display text-2xl font-semibold text-ink">{nomProduit}</p>
                  <p className="text-ink-soft">Boutique : {moi.boutique?.nom ?? moi.organisation ?? moi.nom}</p>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-foam p-3"><dt className="text-ink-faint">Quantité</dt><dd className="font-semibold text-ink text-lg">{unites} {unite}</dd></div>
                  <div className="rounded-xl bg-foam p-3"><dt className="text-ink-faint">Prix</dt><dd className="font-semibold text-ink text-lg">{prix.toLocaleString('fr-FR')} F / {unite}</dd></div>
                </dl>
                <p className="text-sm text-ink-soft">Valeur du stock : <strong className="text-ocean">{fcfa(total)}</strong></p>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEtape('quantite')} className="btn btn-outline flex-1 cursor-pointer">Modifier</button>
            </div>
          </div>
        )}

        {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}

        {etape !== 'produit' || estAutre ? (
          etape === 'recap' ? (
            <button type="button" onClick={publier} className="btn btn-primary w-full !py-4 !text-lg cursor-pointer"><Icon name="check_circle" className="!text-[1.4rem]" /> Mettre en vente</button>
          ) : (
            <button type="button" onClick={suivant} className="btn btn-primary w-full !py-4 !text-lg cursor-pointer">Continuer <Icon name="arrow_forward" className="!text-[1.3rem]" /></button>
          )
        ) : null}
      </div>
    </Sheet>
  );
}
