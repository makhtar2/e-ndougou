'use client';

import React from 'react';
import Icon from '@/components/Icon';
import { toast } from '@/components/Toaster';

/** Partage natif (WhatsApp, SMS…) quand le téléphone le propose, sinon copie du lien. */
export default function BoutonPartager({ titre, texte, chemin, className = 'btn btn-outline !py-2.5 !text-sm' }: { titre: string; texte: string; chemin: string; className?: string }) {
  const partager = async () => {
    const url = new URL(chemin, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: titre, text: texte, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast('Lien copié');
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') toast('Partage impossible sur cet appareil.', 'err');
    }
  };
  return (
    <button type="button" onClick={partager} className={`${className} cursor-pointer`}>
      <Icon name="send" className="!text-[1.1rem]" /> Partager
    </button>
  );
}
