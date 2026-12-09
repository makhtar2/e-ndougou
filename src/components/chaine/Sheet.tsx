'use client';

import React, { useEffect, useRef } from 'react';
import Icon from '@/components/Icon';

/** Feuille modale : bottom-sheet sur mobile, fenêtre centrée sur desktop. */
export default function Sheet({ titre, onClose, children, large = false }: { titre: string; onClose: () => void; children: React.ReactNode; large?: boolean }) {
  const panneau = useRef<HTMLDivElement>(null);
  const depart = useRef<number | null>(null);
  const delta = useRef(0);

  // Glisser l'en-tête vers le bas ferme la feuille (téléphone)
  const toucheDebut = (e: React.TouchEvent) => {
    depart.current = e.touches[0].clientY;
    delta.current = 0;
    if (panneau.current) panneau.current.style.transition = 'none';
  };
  const toucheMouvement = (e: React.TouchEvent) => {
    if (depart.current === null) return;
    delta.current = Math.max(0, e.touches[0].clientY - depart.current);
    if (panneau.current) panneau.current.style.transform = `translateY(${delta.current}px)`;
  };
  const toucheFin = () => {
    if (depart.current === null) return;
    depart.current = null;
    if (delta.current > 110) {
      if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate(6);
      onClose();
      return;
    }
    if (panneau.current) {
      panneau.current.style.transition = 'transform .2s ease';
      panneau.current.style.transform = '';
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-center md:p-4 bg-ink/60 backdrop-blur-sm animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true" aria-label={titre}>
      <div ref={panneau} className={`bg-white w-full ${large ? 'md:max-w-2xl' : 'md:max-w-lg'} max-h-[92dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl shadow-2xl animate-scaleUp`} onClick={(e) => e.stopPropagation()}>
        <div onTouchStart={toucheDebut} onTouchMove={toucheMouvement} onTouchEnd={toucheFin} onTouchCancel={toucheFin} className="sticky top-0 z-10 bg-white/95 backdrop-blur px-5 pt-2 pb-3 border-b border-ink/8 touch-none md:touch-auto">
          <span className="md:hidden block w-10 h-1.5 rounded-full bg-ink/15 mx-auto mb-2.5" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-ink">{titre}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="w-10 h-10 rounded-full hover:bg-foam flex items-center justify-center cursor-pointer">
            <Icon name="close" className="!text-[1.3rem]" />
          </button>
          </div>
        </div>
        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
