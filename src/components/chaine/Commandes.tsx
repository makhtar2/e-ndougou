'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Sheet from '@/components/chaine/Sheet';
import { Progression, Timeline } from '@/components/chaine/Timeline';
import { ChaineState, Commande, Profil, STATUT_META, commandesDuProfil, estVendeur, fcfa, lotDe, nomAffiche, profilDe, MODES_PAIEMENT } from '@/data/chaine';
import { actions } from '@/data/chaineStore';
import AvisSheet from '@/components/chaine/AvisSheet';
import Etoiles from '@/components/Etoiles';
import { toast } from '@/components/Toaster';

export interface ActionCmd {
  key: string;
  label: string;
  succes?: string;
  icon: string;
  primaire?: boolean;
  run: () => { ok: boolean; erreur?: string };
}

/** Actions possibles sur une commande, selon la personne et le statut. */
export function actionsPour(c: Commande, moi: Profil, ouvrirAvis?: (c: Commande) => void): ActionCmd[] {
  const out: ActionCmd[] = [];
  if (moi.id === c.vendeurId && c.statut === 'DEMANDEE') {
    out.push({ key: 'ok', label: 'Confirmer la commande', succes: 'Commande confirmée · l’acheteur est prévenu', icon: 'check_circle', primaire: true, run: () => actions.confirmer(c.id) });
    out.push({ key: 'ko', label: 'Refuser', succes: 'Commande refusée · acheteur remboursé', icon: 'close', run: () => actions.refuser(c.id) });
  }
  if (moi.id === c.acheteurId && c.statut === 'DEMANDEE') out.push({ key: 'an', label: 'Annuler', succes: 'Commande annulée · paiement remboursé', icon: 'close', run: () => actions.annuler(c.id) });
  if (moi.id === c.acheteurId && c.statut === 'CONFIRMEE') out.push({ key: 're', label: 'J’ai retiré ma commande', succes: 'Retrait confirmé · le vendeur est payé', icon: 'verified', primaire: true, run: () => actions.retirer(c.id) });
  if (moi.id === c.acheteurId && c.statut === 'RETIREE' && !c.avis) {
    out.push({ key: 'av', label: 'Laisser un avis', icon: 'star', run: () => { ouvrirAvis?.(c); return { ok: true }; } });
  }
  return out;
}

export function StatutBadge({ statut }: { statut: Commande['statut'] }) {
  const m = STATUT_META[statut];
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${m.tone}`}>{m.label}</span>;
}

function CommandeCard({ c, state, moi, onOpen, onAction }: { c: Commande; state: ChaineState; moi: Profil; onOpen: () => void; onAction: (a: ActionCmd) => void }) {
  const lot = lotDe(state, c.lotId);
  const jeVends = moi.id === c.vendeurId;
  const autre = jeVends ? profilDe(state, c.acheteurId) : profilDe(state, c.vendeurId);
  const acts = actionsPour(c, moi);
  const principale = acts.find((a) => a.primaire);
  const avis = acts.find((a) => a.key === 'av');
  return (
    <li className="card !rounded-2xl p-4 space-y-3">
      <button type="button" onClick={onOpen} className="w-full text-left cursor-pointer space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-ink-faint">{c.ref} · {new Date(c.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</p>
            <h3 className="font-semibold text-ink leading-snug truncate">{lot?.produit ?? 'Produit'}</h3>
            <p className="text-sm text-ink-soft truncate">{jeVends ? 'Acheteur' : 'Boutique'} : {nomAffiche(autre)}</p>
          </div>
          <StatutBadge statut={c.statut} />
        </div>
        <div className="flex items-end justify-between gap-3">
          <p className="text-sm text-ink-soft">{c.unites} × {lot?.unite}</p>
          <p className="font-display text-xl font-semibold text-ocean">{fcfa(c.sousTotal)}</p>
        </div>
        {(c.statut === 'DEMANDEE' || c.statut === 'CONFIRMEE') && (
          <p className="flex items-center gap-1.5 text-xs text-ink-soft"><Icon name="location_on" className="!text-[1rem] text-ocean" /> Retrait : {c.retrait}</p>
        )}
        <Progression etape={STATUT_META[c.statut].etape} annulee={c.statut === 'REFUSEE' || c.statut === 'ANNULEE'} />
      </button>
      {avis && !principale && (
        <button type="button" onClick={() => onAction(avis)} className="btn btn-outline w-full !py-2.5 !text-sm cursor-pointer">
          <Icon name="star" className="!text-[1.1rem] text-coral-deep" /> Laisser un avis
        </button>
      )}
      {c.avis && (
        <p className="flex items-center gap-2 text-xs text-ink-soft"><Etoiles valeur={c.avis.note} taille={13} /> {moi.id === c.acheteurId ? 'Votre avis' : 'Avis de l’acheteur'}</p>
      )}
      {principale && (
        <button type="button" onClick={() => onAction(principale)} className="btn btn-primary w-full !py-3 !text-base cursor-pointer">
          <Icon name={principale.icon} className="!text-[1.2rem]" /> {principale.label}
        </button>
      )}
    </li>
  );
}

export function CommandesPanel({ state, moi }: { state: ChaineState; moi: Profil }) {
  const [filtre, setFiltre] = useState<'toutes' | 'cours' | 'retirees'>('toutes');
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [avisCmd, setAvisCmd] = useState<Commande | null>(null);

  const toutes = commandesDuProfil(state, moi).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const liste = toutes.filter((c) => (filtre === 'toutes' ? true : filtre === 'retirees' ? c.statut === 'RETIREE' : c.statut === 'DEMANDEE' || c.statut === 'CONFIRMEE'));
  const cmd = ouverte ? state.commandes.find((c) => c.id === ouverte) : undefined;

  const executer = (a: ActionCmd) => {
    if (a.key === 'av') return;
    const r = a.run();
    if (r.ok && a.succes) toast(a.succes);
    if (!r.ok) toast(r.erreur ?? 'Action impossible.', 'err');
  };
  const agir = (c: Commande) => (a: ActionCmd) => (a.key === 'av' ? setAvisCmd(c) : executer(a));

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Filtrer les commandes">
        {([['toutes', 'Toutes'], ['cours', 'En cours'], ['retirees', 'Retirées']] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filtre === k} onClick={() => setFiltre(k)} className={`min-h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap cursor-pointer ${filtre === k ? 'bg-abyss text-white' : 'bg-white border border-ink/10 text-ink-soft hover:bg-lagoon-soft'}`}>
            {l}
          </button>
        ))}
      </div>
      {liste.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink/20 bg-white p-10 text-center space-y-3">
          <span className="w-14 h-14 mx-auto rounded-full bg-dune-soft text-dune flex items-center justify-center"><Icon name="shopping_bag" className="!text-[1.6rem]" /></span>
          <p className="font-semibold text-ink">Aucune commande ici</p>
          <p className="text-sm text-ink-soft">{estVendeur(moi.role) ? 'Les commandes de vos clients apparaîtront ici.' : 'Parcourez le marché et commandez un produit.'}</p>
          {!estVendeur(moi.role) && <Link href="/marche" className="btn btn-primary !py-2.5 !text-sm">Voir le marché</Link>}
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {liste.map((c) => (
            <CommandeCard key={c.id} c={c} state={state} moi={moi} onOpen={() => setOuverte(c.id)} onAction={agir(c)} />
          ))}
        </ul>
      )}

      {avisCmd && <AvisSheet cmd={avisCmd} state={state} onClose={() => setAvisCmd(null)} />}

      {cmd && (
        <Sheet titre={cmd.ref} onClose={() => setOuverte(null)} large>
          <DetailCommande c={cmd} state={state} moi={moi} onAction={(a) => (a.key === 'av' ? (setOuverte(null), setAvisCmd(cmd)) : executer(a))} />
        </Sheet>
      )}
    </div>
  );
}

function DetailCommande({ c, state, moi, onAction }: { c: Commande; state: ChaineState; moi: Profil; onAction: (a: ActionCmd) => void }) {
  const lot = lotDe(state, c.lotId);
  const vendeur = profilDe(state, c.vendeurId);
  const acheteur = profilDe(state, c.acheteurId);
  const jeVends = moi.id === c.vendeurId;
  const autre = jeVends ? acheteur : vendeur;
  const acts = actionsPour(c, moi);
  const ligne = (l: string, v: string, fort = false) => (
    <div className={`flex justify-between gap-4 py-2 ${fort ? 'font-semibold text-ink border-t border-ink/10 mt-1 pt-3' : 'text-ink-soft'}`}>
      <span>{l}</span><span className={fort ? 'text-ocean font-display text-lg' : 'text-ink'}>{v}</span>
    </div>
  );
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink">{lot?.produit}</h3>
          <p className="text-sm text-ink-soft">{c.unites} × {lot?.unite}</p>
        </div>
        <StatutBadge statut={c.statut} />
      </div>
      <Progression etape={STATUT_META[c.statut].etape} annulee={c.statut === 'REFUSEE' || c.statut === 'ANNULEE'} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
        {[['Boutique', vendeur?.boutique?.nom ?? nomAffiche(vendeur)], ['Acheteur', nomAffiche(acheteur)], ['Retrait', c.retrait]].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-foam p-3">
            <p className="text-xs text-ink-faint">{l}</p>
            <p className="font-semibold text-ink truncate">{v}</p>
          </div>
        ))}
      </div>

      {autre && (c.statut === 'DEMANDEE' || c.statut === 'CONFIRMEE') && (
        <a href={`tel:${autre.telephone}`} className="btn btn-outline w-full !py-3">
          <Icon name="phone" className="!text-[1.2rem]" /> Appeler {jeVends ? 'l’acheteur' : 'le vendeur'} · {autre.telephone}
        </a>
      )}

      <div className="rounded-2xl border border-ink/10 px-4 py-2 text-sm">
        {ligne(`${c.unites} × ${fcfa(c.prixUnite)}`, fcfa(c.sousTotal))}
        {jeVends && ligne('Commission E-Ndougou (3 %)', `− ${fcfa(c.commission)}`)}
        {ligne(jeVends ? 'Net pour vous' : 'Total à payer', fcfa(jeVends ? c.sousTotal - c.commission : c.sousTotal), true)}
        <div className="flex items-center gap-3 pt-3 mt-1 border-t border-ink/8">
          <span className="w-10 h-10 rounded-xl flex items-center justify-center text-[11px] font-bold shrink-0" style={{ backgroundColor: MODES_PAIEMENT[c.paiementMode].couleur, color: MODES_PAIEMENT[c.paiementMode].texte }} aria-hidden="true">{c.paiementMode === 'WAVE' ? 'Wave' : 'OM'}</span>
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-semibold text-ink">{MODES_PAIEMENT[c.paiementMode].label} · {c.paiementTel}</p>
            <p className="text-ink-faint font-mono">Réf. {c.paiementRef}</p>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${c.paiement === 'BLOQUE' ? 'bg-coral-soft text-coral-deep' : c.paiement === 'LIBERE' ? 'bg-lagoon-soft text-ocean' : 'bg-rose-100 text-rose-800'}`}>
            {c.paiement === 'BLOQUE' ? 'Séquestre' : c.paiement === 'LIBERE' ? (jeVends ? 'Versé' : 'Versé au vendeur') : 'Remboursé'}
          </span>
        </div>
        <p className="flex items-center gap-2 text-xs text-ink-soft pt-2">
          <Icon name="shield" className="!text-[1rem] text-ocean shrink-0" />
          {c.paiement === 'BLOQUE' ? (jeVends ? `Les ${fcfa(c.sousTotal - c.commission)} vous seront versés via ${MODES_PAIEMENT[c.paiementMode].label} dès que l’acheteur confirme le retrait.` : 'Votre argent est bloqué en séquestre jusqu’au retrait.') : c.paiement === 'LIBERE' ? (jeVends ? `${fcfa(c.sousTotal - c.commission)} versés via ${MODES_PAIEMENT[c.paiementMode].label}.` : 'Paiement versé au vendeur.') : `${fcfa(c.sousTotal)} remboursés via ${MODES_PAIEMENT[c.paiementMode].label}.`}
        </p>
      </div>

      {c.avis && (
        <div className="rounded-2xl bg-coral-soft p-4 space-y-1.5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Etoiles valeur={c.avis.note} taille={16} /> {moi.id === c.acheteurId ? 'Votre avis' : 'Avis de l’acheteur'}</p>
          {c.avis.commentaire && <p className="text-sm text-ink-soft">« {c.avis.commentaire} »</p>}
        </div>
      )}

      <div>
        <h4 className="font-semibold text-ink mb-3">Suivi de la commande</h4>
        <Timeline evenements={c.evenements} />
      </div>

      <div className="flex flex-wrap gap-2.5">
        {acts.map((a) => (
          <button key={a.key} type="button" onClick={() => onAction(a)} className={`btn ${a.primaire ? 'btn-primary' : 'btn-outline'} !py-2.5 !text-sm cursor-pointer`}>
            <Icon name={a.icon} className="!text-[1.1rem]" /> {a.label}
          </button>
        ))}
        <Link href={`/recu/${c.ref}`} className="btn btn-outline !py-2.5 !text-sm">
          <Icon name="article" className="!text-[1.1rem]" /> Reçu
        </Link>
        {vendeur?.boutique && (
          <Link href={`/b/${vendeur.boutique.slug}`} className="btn btn-outline !py-2.5 !text-sm">
            <Icon name="storefront" className="!text-[1.1rem]" /> Voir la boutique
          </Link>
        )}
      </div>
    </div>
  );
}
