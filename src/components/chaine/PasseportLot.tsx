'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProductCover from '@/components/ProductCover';
import QRCode from 'qrcode';
import Icon from '@/components/Icon';
import { Timeline } from '@/components/chaine/Timeline';
import BoutonPartager from '@/components/BoutonPartager';
import { ROLE_META, fcfa, filiation, nomAffiche, noteDe, profilDe } from '@/data/chaine';
import { NoteCompacte } from '@/components/Etoiles';
import { useChaine } from '@/data/chaineStore';

export default function PasseportLot({ code }: { code: string }) {
  const { state } = useChaine();
  const lot = state.lots.find((l) => l.code === code);
  const [qr, setQr] = useState('');

  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/lot/${code}`, { margin: 1, width: 240, color: { dark: '#0a3d1e', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [code]);

  if (!lot) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <span className="w-16 h-16 rounded-full bg-dune-soft text-dune mx-auto flex items-center justify-center"><Icon name="qr_code" className="!text-[2rem]" /></span>
        <h1 className="font-display text-2xl font-semibold text-ink">Lot introuvable</h1>
        <p className="text-ink-soft">Le code « {code} » ne correspond à aucun lot connu.</p>
        <Link href="/marche" className="btn btn-primary">Retour au marché</Link>
      </div>
    );
  }

  const chaine = filiation(state, lot);
  const vendeur = profilDe(state, lot.vendeurId);
  const commandes = state.commandes.filter((c) => c.lotId === lot.id);
  const livrees = commandes.filter((c) => c.statut === 'RETIREE');
  const evenements = [
    ...chaine.flatMap((l) => l.evenements),
    ...commandes.flatMap((c) => c.evenements),
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <Link href="/espace" className="inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-ocean hover:underline"><Icon name="arrow_back" className="!text-[1rem]" /> Mon espace</Link>

      <header className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-start">
        <div className="flex gap-4">
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-lagoon-soft shrink-0">
            <ProductCover src={lot.image} alt={lot.titre} produit={lot.produit} sizes="112px" />
          </div>
          <div className="space-y-2 min-w-0">
            <span className="eyebrow">Passeport du lot</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink leading-tight text-balance">{lot.titre}</h1>
            <p className="text-sm text-ink-soft">{lot.code} · {lot.commune} · mis en ligne le {new Date(lot.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <div className="flex md:flex-col items-center gap-3 rounded-2xl bg-white border border-ink/10 p-3 shadow-sm">
          {qr ? <Image src={qr} alt={`QR code du lot ${lot.code}`} width={120} height={120} unoptimized className="w-28 h-28" /> : <div className="w-28 h-28 rounded-lg bg-foam" />}
          <div className="space-y-2"><p className="text-xs text-ink-soft max-w-[9rem] md:text-center">Scannez pour vérifier l’origine et le parcours de ce lot.</p><BoutonPartager titre={`Lot ${lot.code} · E-Ndougou`} texte={`Origine et parcours de « ${lot.titre} »`} chemin={`/lot/${lot.code}`} className="btn btn-outline !py-2 !px-4 !text-sm w-full" /></div>
        </div>
      </header>

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { l: 'Vendeur', v: nomAffiche(vendeur), i: ROLE_META[vendeur?.role ?? 'VENDEUR'].icon, extra: <NoteCompacte {...noteDe(state, lot.vendeurId)} /> },
          { l: 'Prix', v: `${fcfa(lot.prixUnite)} / ${lot.unite}`, i: 'show_chart' },
          { l: 'Stock restant', v: `${lot.disponiblesUnites} / ${lot.stockUnites} ${lot.unite}`, i: 'inventory' },
          { l: 'Retraits', v: `${livrees.length} confirmée${livrees.length > 1 ? 's' : ''}`, i: 'verified' },
        ].map((x) => (
          <li key={x.l} className="card !rounded-2xl p-4 space-y-1.5">
            <Icon name={x.i} className="!text-[1.3rem] text-ocean" />
            <p className="text-xs text-ink-faint">{x.l}</p>
            <p className="font-semibold text-ink leading-snug">{x.v}</p>
            {'extra' in x && x.extra}
          </li>
        ))}
      </ul>

      {chaine.length > 1 && (
        <section className="card !rounded-3xl p-5" aria-label="Filiation du lot">
          <h2 className="font-semibold text-ink mb-4">De la matière première au produit fini</h2>
          <ol className="flex flex-col sm:flex-row sm:items-stretch gap-2">
            {chaine.map((l, i) => {
              const p = profilDe(state, l.vendeurId);
              return (
                <React.Fragment key={l.id}>
                  {i > 0 && <Icon name="arrow_forward" className="self-center text-ocean rotate-90 sm:rotate-0" />}
                  <li className={`flex-1 rounded-2xl p-4 border ${l.id === lot.id ? 'border-ocean bg-lagoon-soft' : 'border-ink/10 bg-white'}`}>
                    <p className="text-xs text-ink-faint">{i === 0 ? 'Origine' : i === chaine.length - 1 ? 'Produit fini' : 'Étape'}</p>
                    <strong className="block text-ink leading-snug">{l.produit}</strong>
                    <span className="text-sm text-ink-soft">{nomAffiche(p)} · {l.commune}</span>
                  </li>
                </React.Fragment>
              );
            })}
          </ol>
        </section>
      )}

      <section className="card !rounded-3xl p-5 sm:p-6">
        <h2 className="font-semibold text-ink mb-5">Parcours complet</h2>
        <Timeline evenements={evenements} />
      </section>
    </div>
  );
}
