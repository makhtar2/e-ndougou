'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import ProductCover from '@/components/ProductCover';
import CommanderSheet from '@/components/chaine/CommanderSheet';
import { toast } from '@/components/Toaster';
import { NoteCompacte } from '@/components/Etoiles';
import { COULEURS_BOUTIQUE, boutiqueParSlug, fcfa, noteDe, degrade } from '@/data/chaine';
import { useChaine, useSynchro } from '@/data/chaineStore';

/** La vitrine d'un vendeur, telle que ses clients la voient (lien partagé, QR de l'affiche). */
export default function BoutiquePublique({ slug }: { slug: string }) {
  const { state, moi } = useChaine();
  const synchro = useSynchro();
  const [commande, setCommande] = useState<string | null>(null);
  const vendeur = boutiqueParSlug(state, slug);

  if (!vendeur?.boutique) {
    if (synchro === 'init') return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-ink-soft" role="status">Ouverture de la boutique…</div>;
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <span className="w-16 h-16 rounded-full bg-dune-soft text-dune mx-auto flex items-center justify-center"><Icon name="storefront" className="!text-[2rem]" /></span>
        <h1 className="font-display text-2xl font-semibold text-ink">Boutique introuvable</h1>
        <p className="text-ink-soft">Le lien « {slug} » ne correspond à aucune boutique.</p>
        <Link href="/marche" className="btn btn-primary">Voir le marché</Link>
      </div>
    );
  }

  const b = vendeur.boutique;
  const teinte = COULEURS_BOUTIQUE[b.couleur].hex;
  const note = noteDe(state, vendeur.id);
  const produits = state.lots.filter((l) => l.vendeurId === vendeur.id);
  const enVente = produits.filter((l) => l.disponiblesUnites > 0);
  const tel = vendeur.telephone.replace(/\D/g, '');
  const wa = `https://wa.me/221${tel.slice(-9)}?text=${encodeURIComponent(`Bonjour, je vous écris depuis votre boutique ${b.nom} sur E-Ndougou.`)}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6">
      <header className="rounded-3xl p-6 sm:p-8 text-white space-y-4" style={{ background: degrade(teinte) }}>
        <div className="flex items-center gap-4">
          <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 flex items-center justify-center shrink-0"><Icon name={b.embleme} className="!text-[2.4rem]" /></span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-4xl font-semibold leading-tight text-balance">{b.nom}</h1>
            <p className="text-white/85 text-sm">{vendeur.nom} · {vendeur.commune}</p>
            <div className="mt-1 [&_*]:!text-white/90"><NoteCompacte {...note} /></div>
          </div>
        </div>
        {b.description && <p className="text-white/90 leading-relaxed">{b.description}</p>}
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-white/15 px-3 py-1.5 flex items-center gap-1.5"><Icon name="schedule" className="!text-[1rem]" />{b.horaires}</span>
          {b.retrait.map((r) => <span key={r} className="rounded-full bg-white/15 px-3 py-1.5 flex items-center gap-1.5"><Icon name="location_on" className="!text-[1rem]" />{r}</span>)}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn !bg-white !text-ink !py-2.5 !text-sm"><Icon name="whatsapp" className="!text-[1.2rem]" /> Écrire sur WhatsApp</a>
          <button
            type="button"
            onClick={async () => {
              const url = window.location.href;
              try {
                if (navigator.share) await navigator.share({ title: b.nom, text: `${b.nom} sur E-Ndougou`, url });
                else {
                  await navigator.clipboard.writeText(url);
                  toast('Lien de la boutique copié');
                }
              } catch {
                /* partage annulé */
              }
            }}
            className="btn !bg-white/15 !text-white !border-white/40 !py-2.5 !text-sm cursor-pointer"
          >
            <Icon name="send" className="!text-[1.1rem]" /> Partager
          </button>
        </div>
      </header>

      <section aria-label="Produits de la boutique" className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-ink">Produits <span className="text-ink-faint text-lg">({enVente.length})</span></h2>
        {produits.length === 0 ? (
          <p className="card !rounded-2xl p-8 text-center text-ink-soft">Cette boutique vient d’ouvrir : les premiers produits arrivent bientôt.</p>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[...enVente, ...produits.filter((l) => l.disponiblesUnites === 0)].map((l) => {
              const epuise = l.disponiblesUnites === 0;
              return (
                <li key={l.id}>
                  <article className={`card !rounded-2xl overflow-hidden h-full flex flex-col ${epuise ? 'opacity-60' : ''}`}>
                    <div className="relative aspect-[4/3] bg-lagoon-soft"><ProductCover src={l.image} alt="" produit={l.produit} sizes="(max-width: 768px) 50vw, 33vw" /></div>
                    <div className="p-3 flex-1 flex flex-col gap-2">
                      <h3 className="font-semibold text-ink leading-snug line-clamp-2">{l.produit}</h3>
                      <p className="text-ocean font-semibold">{fcfa(l.prixUnite)} <span className="text-xs font-normal text-ink-faint">/ {l.unite}</span></p>
                      <p className="text-xs text-ink-faint">{epuise ? 'Épuisé' : `${l.disponiblesUnites} ${l.unite} disponibles`}</p>
                      <button type="button" disabled={epuise || moi?.id === vendeur.id} onClick={() => setCommande(l.id)} className="btn btn-primary !py-2.5 !text-sm mt-auto cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {moi?.id === vendeur.id ? 'Votre produit' : 'Commander'}
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {commande && <CommanderSheet lotId={commande} onClose={() => setCommande(null)} />}
    </div>
  );
}
