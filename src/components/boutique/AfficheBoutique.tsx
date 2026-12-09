'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import QRCode from 'qrcode';
import Icon from '@/components/Icon';
import { COULEURS_BOUTIQUE, boutiqueParSlug, degrade } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';
import { SITE } from '@/data/site';

/** Affiche A4 à imprimer : le QR code ouvre directement la boutique. */
export default function AfficheBoutique({ slug }: { slug: string }) {
  const { state } = useChaine();
  const vendeur = boutiqueParSlug(state, slug);
  const [qr, setQr] = useState('');

  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/b/${slug}`, { margin: 1, width: 640, color: { dark: '#0a3d1e', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [slug]);

  if (!vendeur?.boutique) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-ink">Boutique introuvable</h1>
        <Link href="/espace" className="btn btn-primary">Mon espace</Link>
      </div>
    );
  }
  const b = vendeur.boutique;
  const teinte = COULEURS_BOUTIQUE[b.couleur].hex;

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <div className="no-print flex flex-wrap gap-2.5">
        <button type="button" onClick={() => window.print()} className="btn btn-primary cursor-pointer"><Icon name="download" className="!text-[1.2rem]" /> Imprimer l’affiche</button>
        <Link href="/espace" className="btn btn-outline">Retour</Link>
      </div>
      <article className="rounded-3xl overflow-hidden border border-ink/10 bg-white text-center print:border-0 print:rounded-none" aria-label={`Affiche de ${b.nom}`}>
        <div className="p-8 text-white space-y-3" style={{ background: degrade(teinte) }}>
          <span className="w-20 h-20 mx-auto rounded-3xl bg-white/20 flex items-center justify-center"><Icon name={b.embleme} className="!text-[3rem]" /></span>
          <h1 className="font-display text-4xl font-semibold leading-tight text-balance">{b.nom}</h1>
          <p className="text-white/90">{vendeur.commune}</p>
        </div>
        <div className="p-8 space-y-4">
          <p className="font-display text-2xl text-ink">Commandez avec votre téléphone</p>
          {qr && <Image src={qr} alt={`QR code de la boutique ${b.nom}`} width={288} height={288} unoptimized className="w-72 h-72 mx-auto" />}
          <p className="text-ink-soft">Scannez, choisissez, payez avec Wave ou Orange Money. Vous venez retirer chez nous.</p>
          <p className="text-sm font-semibold text-ink">{b.horaires} · {b.retrait.join(' · ')}</p>
          <p className="text-xs text-ink-faint pt-3 border-t border-ink/10 flex items-center justify-center gap-2"><Image src="/logo.png" alt="" width={20} height={20} className="w-5 h-5 object-contain" /> {SITE.name} · {SITE.url.replace(/^https?:\/\//, '')}/b/{b.slug}</p>
        </div>
      </article>
    </div>
  );
}
