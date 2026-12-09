'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import Image from 'next/image';
import Icon from '@/components/Icon';
import BoutonPartager from '@/components/BoutonPartager';
import { MODES_PAIEMENT, fcfa, lotDe, nomAffiche, profilDe, STATUT_META } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';

/** Reçu imprimable (ou à enregistrer en PDF depuis le menu d'impression du téléphone). */
export default function RecuCommande({ refCommande }: { refCommande: string }) {
  const { state, moi } = useChaine();
  const cmd = state.commandes.find((c) => c.ref === refCommande);
  const lot = cmd ? lotDe(state, cmd.lotId) : undefined;
  const [qr, setQr] = useState('');

  useEffect(() => {
    if (!lot) return;
    QRCode.toDataURL(`${window.location.origin}/lot/${lot.code}`, { margin: 1, width: 160, color: { dark: '#0a3d1e', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [lot]);

  if (!cmd || !lot) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-ink">Commande introuvable</h1>
        <p className="text-ink-soft">Aucune commande ne porte la référence « {refCommande} ».</p>
        <Link href="/espace" className="btn btn-primary">Mon espace</Link>
      </div>
    );
  }

  const vendeur = profilDe(state, cmd.vendeurId);
  const acheteur = profilDe(state, cmd.acheteurId);
  const estVendeur = moi?.id === cmd.vendeurId;
  const total = cmd.sousTotal;
  const ligne = (l: string, v: string, fort = false) => (
    <div className={`flex justify-between gap-4 py-2 ${fort ? 'border-t-2 border-ink/80 mt-1 pt-3 text-lg font-semibold text-ink' : 'text-ink-soft border-b border-ink/10'}`}>
      <span>{l}</span>
      <span className={fort ? 'font-display text-ocean' : 'text-ink'}>{v}</span>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="no-print flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => window.print()} className="btn btn-primary !py-2.5 !text-sm cursor-pointer">
          <Icon name="download" className="!text-[1.1rem]" /> Imprimer / PDF
        </button>
        <BoutonPartager titre={`Reçu ${cmd.ref} · E-Ndougou`} texte={`Reçu de la commande ${cmd.ref}`} chemin={`/recu/${cmd.ref}`} />
      </div>

      <article className="bg-white rounded-3xl border border-ink/10 shadow-sm p-6 sm:p-8 space-y-6 print:shadow-none print:border-0 print:p-0" aria-label={`Reçu ${cmd.ref}`}>
        <header className="flex items-start justify-between gap-4 pb-5 border-b-2 border-ocean">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="" width={48} height={48} className="w-12 h-12 object-contain" />
            <div>
              <p className="font-display text-xl font-semibold text-ink leading-tight">E-Ndougou</p>
              <p className="text-xs text-ink-soft">Boutiques de la Vallée</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs uppercase tracking-widest text-ink-faint">Reçu</p>
            <p className="font-display text-lg font-semibold text-ocean whitespace-nowrap">{cmd.ref}</p>
            <p className="text-xs text-ink-soft">{new Date(cmd.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          {[['Boutique', vendeur], ['Acheteur', acheteur]].map(([l, p]) => (
            <div key={l as string}>
              <p className="text-xs uppercase tracking-wider text-ink-faint">{l as string}</p>
              <p className="font-semibold text-ink">{p ? nomAffiche(p as NonNullable<typeof vendeur>) : '—'}</p>
              {p ? <p className="text-ink-soft">{(p as NonNullable<typeof vendeur>).commune}</p> : null}
            </div>
          ))}
        </section>

        <section>
          <div className="rounded-2xl bg-foam p-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{lot.produit}</p>
              <p className="text-sm text-ink-soft">{cmd.unites} × {lot.unite} · lot {lot.code}</p>
            </div>
            {qr && <Image src={qr} alt={`QR du lot ${lot.code}`} width={72} height={72} unoptimized className="w-[4.5rem] h-[4.5rem] shrink-0" />}
          </div>
        </section>

        <section className="text-sm">
          {ligne(`${cmd.unites} × ${fcfa(cmd.prixUnite)}`, fcfa(cmd.sousTotal))}
          {ligne('Retrait', cmd.retrait)}
          {estVendeur && ligne('Commission E-Ndougou (3 %)', `− ${fcfa(cmd.commission)}`)}
          {ligne(estVendeur ? 'Net pour le vendeur' : 'Total', fcfa(estVendeur ? cmd.sousTotal - cmd.commission : total), true)}
        </section>

        <footer className="text-xs text-ink-soft space-y-1 pt-2 border-t border-ink/10">
          <p>
            Statut : <strong className="text-ink">{STATUT_META[cmd.statut].label}</strong> · Paiement{' '}
            <strong className="text-ink">{MODES_PAIEMENT[cmd.paiementMode].label}</strong> ({cmd.paiementTel}), réf. <span className="font-mono">{cmd.paiementRef}</span> :{' '}
            <strong className="text-ink">{cmd.paiement === 'BLOQUE' ? 'bloqué en séquestre' : cmd.paiement === 'LIBERE' ? 'versé au vendeur' : 'remboursé'}</strong> (transaction simulée)
          </p>
          <p>Reçu informatif généré par E-Ndougou. Le passeport du lot, avec son parcours complet, est accessible via le QR code.</p>
        </footer>
      </article>
    </div>
  );
}
