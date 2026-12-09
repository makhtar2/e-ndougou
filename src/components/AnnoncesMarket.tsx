'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { ANNONCES_INITIALES, Annonce } from '@/data/annonces';
import { useRouter } from 'next/navigation';
import ProductCover from '@/components/ProductCover';
import CommanderSheet from '@/components/chaine/CommanderSheet';
import { actions as chaineActions, useChaine } from '@/data/chaineStore';
import { lotVersAnnonce, noteDe, prixAuKg, profilIdDepuisVendeur } from '@/data/chaine';
import { NoteCompacte } from '@/components/Etoiles';
import { FAMILLES, Famille, familleDe } from '@/data/catalogue';

const ICONE_FAMILLE: Record<Famille, string> = { PECHE: 'set_meal', AGRICOLE: 'agriculture', TRANSFORME: 'inventory_2' };


export default function AnnoncesMarket({ limite, titreH1 = false }: { limite?: number; titreH1?: boolean } = {}) {
  const TitreCarte = titreH1 ? 'h2' : 'h3';
  const { state: chaine } = useChaine();
  const [annoncesBase, setAnnonces] = useState<Annonce[]>(ANNONCES_INITIALES);
  
  // Les lots publiés depuis « Mon espace » (et les produits transformés) rejoignent le catalogue
  const annonces = useMemo(
    () => [
      ...chaine.lots.filter((l) => !l.annonceId && l.disponiblesUnites > 0).map((l) => lotVersAnnonce(chaine, l)).filter((a): a is Annonce => Boolean(a)),
      ...annoncesBase,
    ],
    [chaine, annoncesBase]
  );

  // Synchronisation des annonces (initiales + personnalisées en localStorage)
  useEffect(() => {
    const loadCustomAnnonces = () => {
      try {
        const stored = localStorage.getItem('walo_annonces_custom');
        if (stored) {
          const customList: Annonce[] = JSON.parse(stored);
          setAnnonces([...customList, ...ANNONCES_INITIALES]);
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadCustomAnnonces();
    window.addEventListener('walo-annonce-added', loadCustomAnnonces);
    return () => window.removeEventListener('walo-annonce-added', loadCustomAnnonces);
  }, []);

  const [famille, setFamille] = useState<Famille>('PECHE');
  const [groupe, setGroupe] = useState('TOUS');
  // Les raccourcis de l'accueil choisissent l'onglet
  useEffect(() => {
    const choisir = (e: Event) => { setFamille((e as CustomEvent<Famille>).detail); setGroupe('TOUS'); };
    window.addEventListener('endougou-famille', choisir);
    return () => window.removeEventListener('endougou-famille', choisir);
  }, []);
  const [searchQuery, setSearchQuery] = useState('');
  const [tri, setTri] = useState<'recents' | 'prix-asc' | 'prix-desc'>('recents');

  // Modale de détail d'un produit
  const [selectedAnnonce, setSelectedAnnonce] = useState<Annonce | null>(null);
  const [commandeLotId, setCommandeLotId] = useState<string | null>(null);
  const commander = (a: Annonce) => {
    setSelectedAnnonce(null);
    setCommandeLotId(a.id.startsWith('lot-') ? a.id : chaineActions.assurerLotDepuisAnnonce(a));
  };

  // Compteurs et sous-filtres : ils changent avec l'onglet choisi
  const parFamille = useMemo(() => annonces.map((a) => ({ a, ...familleDe(a.produitDetail || a.titre, a.categorie) })), [annonces]);
  const groupes = useMemo(() => {
    const m = new Map<string, number>();
    parFamille.filter((x) => x.famille === famille).forEach((x) => m.set(x.groupe, (m.get(x.groupe) ?? 0) + 1));
    return [...m.entries()].sort((x, y) => y[1] - x[1]);
  }, [parFamille, famille]);

  // Filtrage
  const filteredAnnonces = useMemo(() => {
    return annonces.filter((a) => {
      // 1. Filtre catégorie de produit
      const f = familleDe(a.produitDetail || a.titre, a.categorie);
      if (f.famille !== famille) return false;
      if (groupe !== 'TOUS' && f.groupe !== groupe) return false;

      // 2. Recherche texte libre
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = a.titre.toLowerCase().includes(q);
        const matchSeller = a.vendeur.nom.toLowerCase().includes(q) || (a.vendeur.entreprise && a.vendeur.entreprise.toLowerCase().includes(q));
        const matchDesc = a.description.toLowerCase().includes(q);
        const matchCommune = a.commune.toLowerCase().includes(q);
        if (!matchTitle && !matchSeller && !matchDesc && !matchCommune) return false;
      }

      return true;
    });
  }, [annonces, famille, groupe, searchQuery]);

  const annoncesTriees = useMemo(() => {
    if (tri === 'recents') return filteredAnnonces;
    const sens = tri === 'prix-asc' ? 1 : -1;
    return [...filteredAnnonces].sort((x, y) => (prixAuKg(x) - prixAuKg(y)) * sens);
  }, [filteredAnnonces, tri]);

  // Écrire au vendeur : on s'assure que sa boutique existe dans la base partagée, puis on ouvre la discussion
  const router = useRouter();
  const openDirectChat = (item: Annonce) => {
    const lotId = item.id.startsWith('lot-') ? item.id : chaineActions.assurerLotDepuisAnnonce(item);
    const vendeurId = item.vendeurId ?? profilIdDepuisVendeur(item.vendeur);
    setSelectedAnnonce(null);
    router.push(`/messages?avec=${encodeURIComponent(vendeurId)}&lot=${encodeURIComponent(lotId)}`);
  };

  // Handler de publication manuelle
  // Échap ferme les modales
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedAnnonce(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="space-y-6">
      
      {/* ─── EN-TÊTE ─── */}
      <header hidden={Boolean(limite)} className="flex flex-col lg:flex-row lg:items-end justify-end gap-5">
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/carte" className="btn btn-outline !py-2.5 !px-5 !text-sm">
            <Icon name="map" className="!text-[1.1rem]" />
            Voir la carte
          </Link>
          <Link href="/vendre" className="btn btn-primary !py-2.5 !px-5 !text-sm">
            <Icon name="storefront" className="!text-[1.1rem]" />
            Ouvrir ma boutique
          </Link>
        </div>
      </header>

      {/* ─── FILTRES : collés en haut pendant le défilement ─── */}
      <div className="space-y-3">
      <div className="bg-white p-2 rounded-2xl border border-ink/10 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative w-full">
          <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint !text-[1.2rem]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Thiof, yaboy, oignon, riz…"
            aria-label="Rechercher un produit"
            className="field !pl-11 !bg-foam"
          />
        </div>
      </div>

      {/* ─── DEUX FAMILLES DE PRODUITS, PUIS SOUS-FILTRES ─── */}
      <div className={`space-y-2.5 ${limite ? '' : 'sticky top-[env(safe-area-inset-top)] lg:top-16 z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8 py-2.5 bg-foam/90 backdrop-blur-lg'}`}>
        <div role="tablist" aria-label="Type de produit" className="grid grid-cols-3 gap-1.5 p-1.5 rounded-[1.35rem] bg-abyss">
          {FAMILLES.map((f) => {
            const on = famille === f.key;
            const n = parFamille.filter((x) => x.famille === f.key).length;
            return (
              <button key={f.key} type="button" role="tab" aria-selected={on} onClick={() => { setFamille(f.key); setGroupe('TOUS'); }} className={`min-h-14 sm:min-h-11 rounded-2xl text-[13px] sm:text-sm font-bold cursor-pointer transition-colors inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 whitespace-nowrap ${on ? 'bg-white text-abyss' : 'text-white/70 hover:text-white'}`}>
                <Icon name={ICONE_FAMILLE[f.key]} className={`!text-[1.2rem] ${on ? 'text-coral' : ''}`} />
                <span>{f.label} <span className={`text-xs ${on ? 'text-ink-faint' : 'text-white/50'}`}>{n}</span></span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Filtrer par produit">
          {[['TOUS', 'Tout'], ...groupes.map(([g]) => [g, g])].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={groupe === key} onClick={() => setGroupe(key)} className={`min-h-10 px-4 rounded-xl font-bold whitespace-nowrap cursor-pointer text-sm border-2 ${groupe === key ? 'bg-coral-soft border-coral text-coral-deep' : 'bg-white text-ink-soft border-transparent hover:border-lagoon-soft'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {!limite && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
          <p className="text-ink-soft whitespace-nowrap" aria-live="polite"><strong className="text-ink">{filteredAnnonces.length}</strong> produit{filteredAnnonces.length > 1 ? 's' : ''}</p>
          <label className="flex items-center gap-2 text-ink-soft">
            <span className="sr-only sm:not-sr-only">Trier</span>
            <select value={tri} onChange={(e) => setTri(e.target.value as typeof tri)} aria-label="Trier les produits" className="min-h-10 rounded-full bg-white border border-ink/15 px-3 text-base sm:text-sm font-medium text-ink cursor-pointer">
              <option value="recents">Récents</option>
              <option value="prix-asc">Moins cher</option>
              <option value="prix-desc">Plus cher</option>
            </select>
          </label>
        </div>
      )}
      </div>

      {/* ─── GRILLE DES PRODUITS STYLE WHATSAPP BUSINESS CATALOGUE ─── */}
      {filteredAnnonces.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-ink/20 space-y-3">
          <span className="w-14 h-14 mx-auto rounded-full bg-dune-soft text-dune flex items-center justify-center">
            <Icon name="search" className="!text-[1.6rem]" />
          </span>
          <h3 className="font-semibold text-lg text-ink">Aucun lot ne correspond à vos filtres</h3>
          <p className="text-sm text-ink-soft max-w-sm mx-auto">
            Modifiez vos critères ou cliquez sur &ldquo;Déposer une offre&rdquo; pour publier votre stock.
          </p>
          <button
            onClick={() => {
              setGroupe('TOUS');
              setSearchQuery('');
            }}
            className="btn btn-outline !text-sm !py-2 !px-5 cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {(limite ? annoncesTriees.slice(0, limite) : annoncesTriees).map((item, idx) => {
            return (
              <div
                key={item.id}
                className="card p-1.5 sm:p-2 flex flex-col justify-between group"
              >
                {/* Image + Badges */}
                <div
                  onClick={() => setSelectedAnnonce(item)}
                  className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden rounded-[1.1rem] sm:rounded-[1.25rem] bg-lagoon-soft cursor-pointer"
                >
                  <ProductCover src={item.imageUrl} alt={item.titre} produit={item.titre} priority={idx < 2 && !limite} className="group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-abyss/70 via-transparent to-transparent pointer-events-none" />


                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap items-center gap-1.5">
                    {item.categorie === 'POISSONS' && (
                      <span className="px-2 py-0.5 rounded-full bg-coral text-[#3a1405] text-[10px] sm:text-[11px] font-extrabold">Frais<span className="hidden sm:inline"> du jour</span></span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold flex items-center gap-1">
                      <Icon name="location_on" className="!text-[0.75rem]" />
                      <span className="truncate max-w-[70px] sm:max-w-none">{item.commune}</span>
                    </span>

                    {(item.datePublication?.includes('Hors-Ligne') || item.isOffline) && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[9px] sm:text-[10px] font-black uppercase flex items-center gap-1 shadow">
                        <Icon name="pending" className="!text-[0.7rem]" />
                        <span className="hidden sm:inline">Hors-Ligne</span>
                      </span>
                    )}
                  </div>

                  {/* Disponibilité en bas d'image avec icônes sac et pesée */}
                  <div className="absolute bottom-2 left-2 right-2 sm:bottom-2.5 sm:left-3 sm:right-3 flex flex-col sm:flex-row items-start sm:items-center justify-between text-white text-[10px] sm:text-[11px] gap-1">
                    <span className="font-semibold truncate flex items-center gap-1 w-full bg-black/40 backdrop-blur-sm sm:bg-transparent rounded-lg px-1.5 sm:px-0 py-0.5 sm:py-0">
                      <Icon name="sack" className="!text-[0.75rem] opacity-90" />
                      <span className="truncate">{item.quantite}</span>
                    </span>
                  </div>
                </div>

                {/* Corps de la Carte */}
                <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
                  <div className="space-y-1 sm:space-y-1.5" onClick={() => setSelectedAnnonce(item)}>
                    <TitreCarte className="font-display font-bold text-sm sm:text-lg text-ink leading-snug hover:text-ocean transition-colors cursor-pointer line-clamp-2">
                      {item.titre}
                    </TitreCarte>
                    <p className="text-[11px] sm:text-sm text-ink-soft line-clamp-1 sm:line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Prix & Commande Min. */}
                  <div className="pt-2 border-t border-ink/8 flex flex-col xl:flex-row xl:items-baseline justify-between gap-1">
                    <div>
                      <span className="text-[10px] sm:text-xs text-ink-faint block">Prix unitaire</span>
                      <div className="flex items-baseline gap-1">
                        <strong className="text-lg sm:text-2xl font-display font-extrabold text-ocean">
                          {item.prix.toLocaleString('fr-FR')}
                        </strong>
                        <span className="text-[10px] sm:text-sm text-ink-soft truncate">{item.unitePrix.split(' ')[0]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Identité du Vendeur */}
                  <div className="flex items-center justify-between text-[11px] sm:text-sm text-ink-muted pt-1">
                    <span className="truncate font-semibold flex items-center gap-1 max-w-[70%]">
                      <Icon name={item.categorie === 'POISSONS' ? 'sailing' : 'agriculture'} className="!text-[0.9rem] sm:!text-[1rem] text-ink-faint shrink-0" />
                      <span className="truncate">{item.vendeur.entreprise || item.vendeur.nom}</span>
                      {item.vendeur.verifie && (
                        <Icon name="verified" className="!text-[0.9rem] sm:!text-[1rem] text-lagoon shrink-0" />
                      )}
                    </span>
                    <div className="hidden sm:block">
                      <NoteCompacte {...noteDe(chaine, item.vendeurId ?? profilIdDepuisVendeur(item.vendeur))} />
                    </div>
                  </div>

                  {/* ─── BOUTONS D'ACTION DIRECTS SANS INTERMÉDIAIRE ─── */}
                  <div className="grid grid-cols-2 sm:grid-cols-[1fr_auto_auto] gap-1.5 sm:gap-2 pt-2 sm:pt-3">
                    <button type="button" onClick={() => commander(item)} className="btn btn-primary col-span-2 sm:col-span-1 !py-2 sm:!py-3 !px-2 sm:!px-3 !text-[11px] sm:!text-sm cursor-pointer whitespace-nowrap">
                      <Icon name="shopping_cart" className="!text-[1rem] sm:!text-[1.1rem]" />
                      Acheter
                    </button>
                    <button type="button" onClick={() => openDirectChat(item)} aria-label={`Discuter avec ${item.vendeur.entreprise || item.vendeur.nom}`} className="btn btn-outline !py-2 sm:!py-3 !px-0 sm:!px-4 cursor-pointer flex items-center justify-center">
                      <Icon name="chat" className="!text-[1rem] sm:!text-[1.1rem]" />
                    </button>
                    <a href={`tel:${item.vendeur.telephone}`} aria-label={`Appeler ${item.vendeur.entreprise || item.vendeur.nom}`} className="btn btn-outline !py-2 sm:!py-3 !px-0 sm:!px-4 flex items-center justify-center">
                      <Icon name="phone" className="!text-[1rem] sm:!text-[1.1rem]" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {limite && filteredAnnonces.length > limite && (
        <div className="flex justify-center">
          <Link href="/marche" className="btn btn-outline">
            Voir les {filteredAnnonces.length} lots du marché <Icon name="arrow_forward" className="!text-[1.1rem]" />
          </Link>
        </div>
      )}

      {/* ─── MODALE DÉTAIL DU PRODUIT STYLE WHATSAPP CATALOGUE ─── */}
      {selectedAnnonce && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink/70 backdrop-blur-sm animate-fadeIn"
          onClick={() => setSelectedAnnonce(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedAnnonce.titre}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Image Plein Format */}
            <div className="relative aspect-[16/10] w-full">
              <ProductCover src={selectedAnnonce.imageUrl} alt={selectedAnnonce.titre} produit={selectedAnnonce.titre} sizes="(max-width: 768px) 100vw, 512px" />
              <button
                onClick={() => setSelectedAnnonce(null)}
                aria-label="Fermer"
                className="absolute top-3 right-3 w-11 h-11 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
              >
                <Icon name="close" className="!text-[1.2rem]" />
              </button>

            </div>

            {/* Contenu Fiche WhatsApp */}
            <div className="p-6 space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">{selectedAnnonce.titre}</h2>
                <div className="flex items-center gap-2 mt-1.5 text-sm text-ink-soft">
                  <span className="inline-flex items-center gap-1"><Icon name="location_on" className="!text-[1rem] text-ocean" />{selectedAnnonce.commune}</span>
                  <span>•</span>
                  <span>Disponibilité : {selectedAnnonce.quantite}</span>
                </div>
              </div>

              {/* Prix & Commande min */}
              <div className="p-4 bg-foam rounded-2xl flex items-center justify-between border border-ink/10">
                <div>
                  <span className="text-[10px] uppercase font-bold text-ink-faint block">Prix unitaire</span>
                  <div className="text-2xl font-display font-semibold text-ocean">
                    {selectedAnnonce.prix.toLocaleString()} {selectedAnnonce.unitePrix}
                  </div>
                </div>
                {selectedAnnonce.moq && (
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-ink-faint block">Commande Min.</span>
                    <span className="text-xs font-bold text-ink bg-white px-2.5 py-1 rounded-lg border border-ink/10">
                      {selectedAnnonce.moq}
                    </span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="text-sm sm:text-base text-ink-soft leading-relaxed">
                {selectedAnnonce.description}
              </div>

              {/* Vendeur WhatsApp */}
              <div className="p-3.5 bg-lagoon-soft rounded-2xl border border-lagoon/30 flex items-center justify-between text-sm">
                <div>
                  <span className="text-xs font-semibold text-ocean block">Vendeur</span>
                  <strong className="text-ink font-bold">{selectedAnnonce.vendeur.entreprise || selectedAnnonce.vendeur.nom}</strong>
                  <span className="block text-ink-muted">{selectedAnnonce.vendeur.telephone}</span>
                </div>
                <span className="text-ocean font-semibold text-xs bg-white px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                  <Icon name="verified" className="!text-[1rem]" /> Profil vérifié
                </span>
              </div>

              {/* Bouton d'Action Immédiat Messagerie Directe */}
              <div className="pt-2 flex items-center gap-3">
                <button type="button" onClick={() => commander(selectedAnnonce)} className="flex-1 btn btn-primary cursor-pointer">
                  <Icon name="shopping_cart" className="!text-[1.2rem]" />
                  Commander
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openDirectChat(selectedAnnonce);
                    setSelectedAnnonce(null);
                  }}
                  aria-label="Discuter avec le vendeur"
                  className="btn btn-outline cursor-pointer"
                >
                  <Icon name="chat" className="!text-[1.2rem]" />
                </button>
                <a
                  href={`tel:${selectedAnnonce.vendeur.telephone}`}
                  className="btn btn-outline !px-4"
                  aria-label="Appeler le vendeur"
                >
                  <Icon name="phone" className="!text-[1.2rem]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {commandeLotId && <CommanderSheet lotId={commandeLotId} onClose={() => setCommandeLotId(null)} />}
    </div>
  );
}
