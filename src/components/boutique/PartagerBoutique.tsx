'use client';

import React from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { toast } from '@/components/Toaster';
import { Boutique } from '@/data/chaine';

/** Les trois façons de faire connaître sa boutique : WhatsApp, lien à copier, affiche à imprimer. */
export default function PartagerBoutique({ boutique, compact = false }: { boutique: Boutique; compact?: boolean }) {
  const lien = () => new URL(`/b/${boutique.slug}`, window.location.origin).toString();

  const whatsapp = () => {
    const texte = `${boutique.nom} est sur E-Ndougou. Commandez directement ici : ${lien()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, '_blank', 'noopener,noreferrer');
  };
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(lien());
      toast('Lien de la boutique copié');
    } catch {
      toast('Copie impossible sur cet appareil.', 'err');
    }
  };

  return (
    <div className={`grid gap-2.5 ${compact ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3'}`}>
      <button type="button" onClick={whatsapp} className="btn btn-primary !py-3 !text-sm cursor-pointer">
        <Icon name="whatsapp" className="!text-[1.2rem]" /> WhatsApp
      </button>
      <button type="button" onClick={copier} className="btn btn-outline !py-3 !text-sm cursor-pointer">
        <Icon name="send" className="!text-[1.1rem]" /> Copier le lien
      </button>
      <Link href={`/b/${boutique.slug}/affiche`} className="btn btn-outline !py-3 !text-sm">
        <Icon name="qr_code" className="!text-[1.2rem]" /> Affiche
      </Link>
    </div>
  );
}
