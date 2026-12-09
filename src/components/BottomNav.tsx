'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/Icon';
import { useChaine } from '@/data/chaineStore';
import { useNonLus } from '@/data/messagerie';

const LEFT = [
  { href: '/marche', label: 'Marché', icon: 'storefront' },
  { href: '/carte', label: 'Carte', icon: 'map' },
];
const RIGHT = [
  { href: '/messages', label: 'Messages', icon: 'chat' },
  { href: '/espace', label: 'Espace', icon: 'insights' },
];

const tic = () => {
  if ('vibrate' in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate(8);
};

function Tab({ href, label, icon, active, badge = 0 }: { href: string; label: string; icon: string; active: boolean; badge?: number }) {
  return (
    <Link
      href={href}
      onClick={tic}
      aria-current={active ? 'page' : undefined}
      aria-label={label}
      className={`dock-tab relative flex items-center justify-center gap-1.5 h-12 rounded-full transition-all duration-300 ease-out active:scale-95 ${
        active ? 'flex-[1.9] bg-white text-abyss px-3' : 'flex-1 text-white/65'
      }`}
    >
      <Icon name={icon} className="!text-[1.35rem] shrink-0" />
      <span className={`dock-label whitespace-nowrap text-[13px] leading-none font-bold ${active ? '' : 'sr-only'}`}>{label}</span>
      {badge > 0 && <span className="absolute top-1 right-[18%] min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-coral text-[#3a1405] text-[10px] font-bold flex items-center justify-center ring-2 ring-abyss" aria-label={`${badge} message${badge > 1 ? 's' : ''} non lu${badge > 1 ? 's' : ''}`}>{badge > 9 ? '9+' : badge}</span>}
    </Link>
  );
}

/** Navigation de l'app : barre flottante sombre (4 onglets, l'onglet actif s'élargit) + bouton micro corail à part. */
export default function BottomNav() {
  const pathname = usePathname();
  const { moi } = useChaine();
  const nonLus = useNonLus(moi?.id);
  const [clavier, setClavier] = useState(false);

  // Comme une app native : le dock disparaît quand le clavier s'ouvre
  useEffect(() => {
    const champ = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !['checkbox', 'radio', 'button', 'submit'].includes((t as HTMLInputElement).type);
    const entre = (e: FocusEvent) => champ(e.target) && setClavier(true);
    const sort = (e: FocusEvent) => champ(e.target) && setClavier(false);
    document.addEventListener('focusin', entre);
    document.addEventListener('focusout', sort);
    return () => {
      document.removeEventListener('focusin', entre);
      document.removeEventListener('focusout', sort);
    };
  }, []);

  if (pathname.startsWith('/admin')) return null;

  const isActive = (href: string) =>
    href === '/marche' ? pathname === '/marche' || pathname === '/' : pathname.startsWith(href);

  return (
    <nav
      aria-label="Navigation principale"
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none transition-transform duration-200 ${clavier ? 'dock-masque' : ''}`}
    >
      <div className="pointer-events-auto w-full max-w-md md:max-w-lg flex items-center gap-2.5">
        <div className="flex-1 flex items-center gap-1 p-1.5 rounded-full bg-abyss shadow-[0_14px_36px_-10px_rgba(7,46,64,0.6)]">
          {[...LEFT, ...RIGHT].map((t) => (
            <Tab key={t.href} {...t} active={isActive(t.href)} badge={t.href === '/messages' ? nonLus : 0} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            tic();
            window.dispatchEvent(new Event('open-walo-voice'));
          }}
          className="dock-fab shrink-0 w-[3.75rem] h-[3.75rem] rounded-full bg-coral text-[#3a1405] flex items-center justify-center shadow-[0_5px_0_#c9521f,0_14px_30px_-8px_rgba(201,82,31,0.6)] active:translate-y-[3px] active:shadow-[0_2px_0_#c9521f] transition-all cursor-pointer"
          aria-label="Parler au micro (WALIA)"
        >
          <Icon name="mic" className="!text-[1.8rem]" />
        </button>
      </div>
    </nav>
  );
}
