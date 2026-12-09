'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Icon from '@/components/Icon';
import { NoteCompacte } from '@/components/Etoiles';
import { COULEURS_BOUTIQUE, boutiquesDe, coordsCommune, fcfa, noteDe, Profil, degrade } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';

const MapOSM = dynamic(() => import('@/components/MapOSM'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-lagoon-soft animate-pulse" aria-hidden="true" />,
});

const CATEGORIES = [
  { key: 'TOUTES', label: 'Tout' },
  { key: 'LÉGUMES', label: 'Légumes' },
  { key: 'CÉRÉALES', label: 'Céréales' },
  { key: 'FRUITS', label: 'Fruits' },
  { key: 'TRANSFORMÉS', label: 'Transformés' },
  { key: 'POISSONS', label: 'Poissons' },
] as const;

const distanceKm = (a: [number, number], b: { lat: number; lng: number }) => {
  const R = 6371;
  const dLat = ((b.lat - a[0]) * Math.PI) / 180;
  const dLng = ((b.lng - a[1]) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a[0] * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

/** Carte des boutiques de la Vallée : chaque pastille est une vraie boutique, avec ses produits et son itinéraire. */
export default function CarteProducteurs() {
  const { state } = useChaine();
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]['key']>('TOUTES');
  const [q, setQ] = useState('');
  const [selection, setSelection] = useState<string | null>(null);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [erreurGps, setErreurGps] = useState('');
  const [recadrer, setRecadrer] = useState(0);

  const boutiques = useMemo(() => {
    const t = q.trim().toLowerCase();
    return boutiquesDe(state)
      .map((p) => {
        const produits = state.lots.filter((l) => l.vendeurId === p.id && l.disponiblesUnites > 0);
        const [lat, lng] = coordsCommune(p.commune, p.id);
        return { p, produits, lat, lng, km: position ? distanceKm([lat, lng], position) : null };
      })
      .filter((b) => b.produits.length > 0)
      .filter((b) => cat === 'TOUTES' || b.produits.some((l) => l.categorie === cat))
      .filter((b) => !t || (b.p.boutique?.nom ?? '').toLowerCase().includes(t) || b.produits.some((l) => l.produit.toLowerCase().includes(t)))
      .sort((x, y) => (x.km ?? 0) - (y.km ?? 0));
  }, [state, cat, q, position]);

  const choisie = boutiques.find((b) => b.p.id === selection) ?? null;

  const localiser = () => {
    setErreurGps('');
    if (!navigator.geolocation) return setErreurGps('La position n’est pas disponible sur cet appareil.');
    navigator.geolocation.getCurrentPosition(
      (pos) => setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setErreurGps('Position refusée. Autorisez-la dans les réglages du navigateur.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const whatsapp = (p: Profil) => `https://wa.me/221${p.telephone.replace(/\D/g, '').slice(-9)}?text=${encodeURIComponent(`Bonjour, je vous écris depuis votre boutique ${p.boutique?.nom ?? ''} sur E-Ndougou.`)}`;

  return (
    <div className="relative h-[calc(100dvh-var(--dock-h))] lg:h-[calc(100dvh-4rem)] flex">
      {/* Liste (ordinateur) */}
      <aside className="hidden lg:flex w-96 shrink-0 flex-col border-r border-ink/10 bg-white" aria-label="Boutiques">
        <div className="p-4 border-b border-ink/10">
          <h1 className="font-display text-2xl font-semibold text-ink">Boutiques autour de vous</h1>
          <p className="text-sm text-ink-soft">{boutiques.length} boutique{boutiques.length > 1 ? 's' : ''} sur la carte</p>
        </div>
        <ul className="flex-1 overflow-y-auto divide-y divide-ink/8">
          {boutiques.map((b) => (
            <li key={b.p.id}>
              <button type="button" onClick={() => setSelection(b.p.id)} className={`w-full text-left p-4 flex gap-3 cursor-pointer hover:bg-foam ${b.p.id === selection ? 'bg-lagoon-soft' : ''}`}>
                <span className="w-11 h-11 rounded-xl text-white flex items-center justify-center shrink-0" style={{ background: degrade(COULEURS_BOUTIQUE[b.p.boutique!.couleur].hex) }}><Icon name={b.p.boutique!.embleme} className="!text-[1.4rem]" /></span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-ink truncate">{b.p.boutique!.nom}</strong>
                  <span className="block text-xs text-ink-faint">{b.p.commune}{b.km !== null && ` · ${b.km.toFixed(0)} km`} · {b.produits.length} produit{b.produits.length > 1 ? 's' : ''}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Carte */}
      <div className="relative flex-1 min-w-0">
        <MapOSM
          points={boutiques.map((b) => ({ id: b.p.id, nom: b.p.boutique!.nom, lat: b.lat, lng: b.lng, couleur: COULEURS_BOUTIQUE[b.p.boutique!.couleur].hex, produits: b.produits.length }))}
          selectedId={selection}
          onSelect={setSelection}
          position={position}
          recadrer={recadrer}
        />

        {/* Recherche + filtres flottants */}
        <div className="absolute top-3 inset-x-3 z-[400] space-y-2 pointer-events-none">
          <div className="pointer-events-auto flex gap-2">
            <label className="relative flex-1 min-w-0">
              <span className="sr-only">Chercher un produit ou une boutique</span>
              <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint !text-[1.2rem]" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Oignon, riz, boutique…" className="field !pl-11 !bg-white shadow-lg" />
            </label>
            <button type="button" onClick={localiser} aria-label="Autour de moi" className={`w-12 h-12 shrink-0 rounded-full shadow-lg flex items-center justify-center cursor-pointer ${position ? 'bg-ocean text-white' : 'bg-white text-ocean'}`}>
              <Icon name="my_location" className="!text-[1.4rem]" />
            </button>
          </div>
          <div className="pointer-events-auto flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Filtrer par produit">
            {CATEGORIES.map((c) => (
              <button key={c.key} type="button" aria-pressed={cat === c.key} onClick={() => setCat(c.key)} className={`min-h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap shadow cursor-pointer ${cat === c.key ? 'bg-abyss text-white' : 'bg-white text-ink-soft'}`}>{c.label}</button>
            ))}
          </div>
          {erreurGps && <p role="alert" className="pointer-events-auto rounded-xl bg-coral-soft text-coral-deep text-sm px-3 py-2 shadow">{erreurGps}</p>}
        </div>

        <button type="button" onClick={() => { setSelection(null); setRecadrer((n) => n + 1); }} aria-label="Voir toutes les boutiques" className="absolute bottom-24 right-2.5 lg:bottom-28 z-[400] w-10 h-10 rounded-lg bg-white shadow-lg flex items-center justify-center text-ink-soft cursor-pointer">
          <Icon name="public" className="!text-[1.3rem]" />
        </button>

        {boutiques.length === 0 && (
          <p className="absolute inset-x-6 top-1/2 -translate-y-1/2 z-[400] rounded-2xl bg-white shadow-lg p-5 text-center text-ink-soft">Aucune boutique ne correspond. Essayez un autre produit.</p>
        )}

        {/* Fiche de la boutique choisie */}
        {choisie && (
          <section className="absolute inset-x-3 bottom-4 lg:left-auto lg:right-4 lg:bottom-4 lg:w-[24rem] z-[400] rounded-3xl bg-white shadow-[0_18px_50px_-12px_rgba(7,46,64,0.45)] p-4 space-y-3 animate-scaleUp" aria-label={choisie.p.boutique!.nom}>
            <div className="flex items-start gap-3">
              <span className="w-12 h-12 rounded-xl text-white flex items-center justify-center shrink-0" style={{ background: degrade(COULEURS_BOUTIQUE[choisie.p.boutique!.couleur].hex) }}><Icon name={choisie.p.boutique!.embleme} className="!text-[1.5rem]" /></span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-ink leading-snug">{choisie.p.boutique!.nom}</h2>
                <p className="text-xs text-ink-faint">{choisie.p.commune}{choisie.km !== null && ` · à ${choisie.km.toFixed(0)} km`} · {choisie.p.boutique!.horaires}</p>
                <NoteCompacte {...noteDe(state, choisie.p.id)} />
              </div>
              <button type="button" onClick={() => setSelection(null)} aria-label="Fermer" className="w-9 h-9 rounded-full hover:bg-foam flex items-center justify-center text-ink-soft cursor-pointer"><Icon name="close" className="!text-[1.3rem]" /></button>
            </div>
            <ul className="flex gap-2 overflow-x-auto no-scrollbar">
              {choisie.produits.slice(0, 6).map((l) => (
                <li key={l.id} className="shrink-0 rounded-xl bg-foam px-3 py-2">
                  <span className="block text-sm font-semibold text-ink whitespace-nowrap">{l.produit}</span>
                  <span className="block text-xs text-ocean font-semibold">{fcfa(l.prixUnite)} <span className="text-ink-faint font-normal">/ {l.unite}</span></span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-[1fr_auto_auto] gap-2">
              <Link href={`/b/${choisie.p.boutique!.slug}`} className="btn btn-primary !py-2.5 !text-sm"><Icon name="storefront" className="!text-[1.1rem]" /> Voir la boutique</Link>
              <a href={whatsapp(choisie.p)} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp" className="btn btn-outline !py-2.5 !px-3.5"><Icon name="whatsapp" className="!text-[1.2rem]" /></a>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${choisie.lat},${choisie.lng}`} target="_blank" rel="noopener noreferrer" aria-label="Itinéraire" className="btn btn-outline !py-2.5 !px-3.5"><Icon name="navigation" className="!text-[1.2rem]" /></a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
