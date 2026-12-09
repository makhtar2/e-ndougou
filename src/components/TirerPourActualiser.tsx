'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import { actualiser } from '@/data/chaineStore';

const SEUIL = 90;
const MAX = 120;

/** Tirer vers le bas en haut de page pour synchroniser, comme dans une app native. */
export default function TirerPourActualiser() {
  const router = useRouter();
  const [tire, setTire] = useState(0);
  const [charge, setCharge] = useState(false);
  const depart = useRef<number | null>(null);
  const distance = useRef(0);
  const enCours = useRef(false);

  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;

    const defilable = (el: Element | null): boolean => {
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight && e.scrollTop > 0) return true;
        if (e.closest('[role=dialog], .leaflet-container, input, textarea, select')) return true;
      }
      return false;
    };

    const onStart = (e: TouchEvent) => {
      if (enCours.current || window.scrollY > 0 || document.body.style.overflow === 'hidden' || defilable(e.target as Element)) {
        depart.current = null;
        return;
      }
      depart.current = e.touches[0].clientY;
      distance.current = 0;
    };
    const onMove = (e: TouchEvent) => {
      if (depart.current === null) return;
      const dy = e.touches[0].clientY - depart.current;
      if (dy <= 0 || window.scrollY > 0) {
        depart.current = null;
        setTire(0);
        return;
      }
      if (e.cancelable) e.preventDefault();
      distance.current = dy;
      setTire(Math.min(MAX, dy * 0.5));
    };
    const onEnd = async () => {
      if (depart.current === null) return;
      const declenche = distance.current * 0.5 >= SEUIL / 2 + 10;
      depart.current = null;
      if (!declenche) return setTire(0);
      enCours.current = true;
      setCharge(true);
      setTire(56);
      if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate(10);
      await Promise.all([actualiser(), new Promise((r) => setTimeout(r, 700))]);
      router.refresh();
      setCharge(false);
      setTire(0);
      enCours.current = false;
    };

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);
    document.addEventListener('touchcancel', onEnd);
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onEnd);
    };
  }, [router]);

  if (tire === 0 && !charge) return null;
  const pret = tire >= SEUIL / 2 + 10;
  return (
    <div className="lg:hidden fixed z-[60] left-1/2 -translate-x-1/2 pointer-events-none" style={{ top: `calc(env(safe-area-inset-top) + ${tire - 44}px)`, transition: charge || tire === 0 ? 'top .25s ease' : 'none' }} aria-hidden="true">
      <span className="w-11 h-11 rounded-full bg-white shadow-lg border border-ink/10 flex items-center justify-center text-ocean">
        <Icon name={charge ? 'sync' : 'arrow_back'} className={`!text-[1.4rem] ${charge ? 'animate-spin' : '-rotate-90'}`} />
      </span>
      <span className="sr-only">{pret ? 'Relâchez pour actualiser' : 'Tirez pour actualiser'}</span>
    </div>
  );
}
