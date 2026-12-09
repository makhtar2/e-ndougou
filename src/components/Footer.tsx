import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/Icon';
import { SITE } from '@/data/site';

/** Pied de page desktop uniquement. */
export default function Footer() {
  return (
    <footer className="hidden lg:block bg-abyss text-white/80 mt-20">
      <div className="max-w-6xl mx-auto px-8 py-12 grid gap-10 md:grid-cols-3">
        <div className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={42} height={42} className="w-10 h-10 rounded-xl" />
            <span className="font-display text-xl font-extrabold text-white">{SITE.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-white/75 max-w-xs">
            {SITE.slogan}. Poisson frais de Guet Ndar et produits du fleuve, en direct, sans intermédiaire.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-coral mb-3.5">Le marché</h3>
          <ul className="space-y-1 text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-10">
            <li><Link href="/marche" className="hover:text-white transition-colors">Poisson et produits frais</Link></li>
            <li><Link href="/vendre" className="hover:text-white transition-colors">Ouvrir ma boutique</Link></li>
            <li><Link href="/service-client" className="hover:text-white transition-colors">Aide</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-coral mb-3.5">Assistance &amp; équipe</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`tel:${SITE.phoneDisplay.replace(/\s/g, '')}`} className="flex items-center gap-2 min-h-10 hover:text-white transition-colors">
                <Icon name="phone" className="!text-[1rem] text-coral" />
                <span>{SITE.phoneDisplay} (lundi – samedi)</span>
              </a>
            </li>
            <li className="flex items-center gap-2 text-white/70">
              <Icon name="location_on" className="!text-[1rem] text-coral" />
              <span>Marché Sor (Saint-Louis) &amp; quai Ross Béthio</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between gap-2 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {SITE.name} · Ndar Digital Show 2026.</p>
          <p>La plateforme de la Vallée du Fleuve Sénégal</p>
        </div>
      </div>
    </footer>
  );
}
