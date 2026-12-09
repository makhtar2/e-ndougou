'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { nomAffiche, profilDe } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';

export default function VerifierLot() {
  const { state } = useChaine();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');

  const chercher = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    const lot = state.lots.find((l) => l.code === c);
    if (!lot) return setErreur(`Aucun lot ne porte le code « ${c || '…'} ». Exemple : WAL-26-0101`);
    router.push(`/lot/${lot.code}`);
  };

  const transformes = state.lots.filter((l) => l.parentLotId);
  const recents = state.lots.slice(0, 8);

  return (
    <div className="space-y-8">
      <form onSubmit={chercher} className="card !rounded-3xl p-5 sm:p-6 space-y-3">
        <label htmlFor="code-lot" className="label">Code du lot (sous le QR code du sac)</label>
        <div className="flex gap-2">
          <input id="code-lot" className="field uppercase" value={code} onChange={(e) => { setCode(e.target.value); setErreur(''); }} placeholder="WAL-26-0101" autoComplete="off" autoCapitalize="characters" />
          <button type="submit" aria-label="Vérifier le lot" className="btn btn-primary shrink-0 cursor-pointer"><Icon name="search" className="!text-[1.2rem]" /><span className="hidden sm:inline">Vérifier</span></button>
        </div>
        {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 rounded-xl px-3 py-2">{erreur}</p>}
        <p className="text-xs text-ink-faint flex items-center gap-1.5"><Icon name="qr_code_scanner" className="!text-[1rem]" /> Sur téléphone, scannez simplement le QR code avec l’appareil photo : il ouvre directement le passeport.</p>
      </form>

      <section aria-labelledby="chaines" className="space-y-3">
        <h2 id="chaines" className="font-semibold text-ink">Lots transformés · filiation complète</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {transformes.map((l) => (
            <li key={l.id}>
              <Link href={`/lot/${l.code}`} className="card !rounded-2xl p-4 flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-dune-soft text-dune flex items-center justify-center shrink-0"><Icon name="science" className="!text-[1.3rem]" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-ink truncate">{l.produit}</strong><span className="text-xs text-ink-faint">{l.code} · {nomAffiche(profilDe(state, l.vendeurId))}</span></span>
                <Icon name="arrow_forward" className="text-ocean" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recents" className="space-y-3">
        <h2 id="recents" className="font-semibold text-ink">Derniers lots mis en ligne</h2>
        <ul className="divide-y divide-ink/8 rounded-2xl bg-white border border-ink/10">
          {recents.map((l) => (
            <li key={l.id}>
              <Link href={`/lot/${l.code}`} className="flex items-center gap-3 px-4 py-3 hover:bg-foam">
                <Icon name="qr_code" className="text-ocean" />
                <span className="min-w-0 flex-1"><strong className="block text-sm text-ink truncate">{l.titre}</strong><span className="text-xs text-ink-faint">{l.code} · {l.commune}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
