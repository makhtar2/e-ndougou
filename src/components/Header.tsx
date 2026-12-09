'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Icon from '@/components/Icon';

const NAV = [
  { href: '/marche', label: 'Marché', icon: 'storefront' },
  { href: '/carte', label: 'Carte', icon: 'map' },
  { href: '/messages', label: 'Messages', icon: 'chat' },
  { href: '/espace', label: 'Mon espace', icon: 'insights' },
  { href: '/service-client', label: 'Aide', icon: 'support_agent' },
];

/** En-tête desktop uniquement : sur mobile, la navigation passe par le dock du bas. */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/marche' ? pathname === '/marche' || pathname === '/' : pathname.startsWith(href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname.startsWith('/admin')) return null;

  return (
    <header
      className={`hidden lg:block sticky top-0 z-50 bg-abyss text-white transition-shadow ${
        scrolled ? 'shadow-[0_10px_30px_-14px_rgba(7,46,64,0.7)]' : ''
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-[4.5rem] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="E-Ndougou · accueil">
          <Image src="/logo.png" alt="" width={40} height={40} priority className="w-10 h-10 rounded-xl" />
          <span className="leading-none">
            <span className="block font-display text-[1.35rem] font-extrabold tracking-tight">E-Ndougou</span>
            <span className="block text-[11px] font-semibold text-lagoon-light mt-1">Du fleuve, de la mer et du champ</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="flex items-center gap-1 h-full">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                className={`relative h-full px-3.5 text-sm font-bold whitespace-nowrap transition-colors flex items-center gap-2 ${
                  active ? 'text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                <Icon name={item.icon} className="!text-[1.15rem]" />
                <span className={active ? '' : 'hidden xl:inline'}>{item.label}</span>
                {active && <span className="absolute left-3 right-3 bottom-0 h-1 rounded-t-full bg-coral" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href="/vendre" className="hidden xl:inline-flex items-center gap-2 h-10 px-4 rounded-xl border-2 border-white/20 text-sm font-bold hover:bg-white/10 transition-colors whitespace-nowrap">
            <Icon name="storefront" className="!text-[1.05rem]" />
            Vendre
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('open-walo-voice'))}
            className="btn btn-coral !px-4 !py-2 !text-sm cursor-pointer"
            aria-label="Parler au micro en wolof ou en français"
          >
            <Icon name="mic" className="!text-[1.1rem]" />
            <span className="hidden xl:inline">Parler</span>
          </button>
        </div>
      </div>
    </header>
  );
}
