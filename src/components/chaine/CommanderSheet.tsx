'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/Icon';
import Sheet from '@/components/chaine/Sheet';
import Onboarding from '@/components/chaine/Onboarding';
import { MODES_LISTE, MODES_PAIEMENT, ModePaiement, TAUX_COMMISSION, fcfa, lotDe, nomAffiche, noteDe, profilDe, refPaiement, telMasque } from '@/data/chaine';
import { NoteCompacte } from '@/components/Etoiles';
import { actions, useChaine } from '@/data/chaineStore';

const CODE_DEMO = '1234';
type Etape = 'panier' | 'paiement' | 'validation' | 'traitement' | 'ok';

/** Pastille de marque : logo de l'opérateur. */
function Marque({ mode, grand = false }: { mode: ModePaiement; grand?: boolean }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 bg-white border border-ink/10 shadow-sm ${grand ? 'w-14 h-14' : 'w-10 h-10'}`} aria-hidden="true">
      <Image 
        src={mode === 'WAVE' ? '/wave.png' : '/orange-money.png'} 
        alt={mode} 
        width={grand ? 56 : 40} 
        height={grand ? 56 : 40} 
        className="w-full h-full object-contain p-1" 
      />
    </span>
  );
}

const ETAPES: Etape[] = ['panier', 'paiement', 'validation', 'ok'];

export default function CommanderSheet({ lotId, onClose }: { lotId: string; onClose: () => void }) {
  const { state, moi } = useChaine();
  const lot = lotDe(state, lotId);
  const vendeur = profilDe(state, lot?.vendeurId);
  const [etape, setEtape] = useState<Etape>('panier');
  const [unites, setUnites] = useState(1);
  const [retrait, setRetrait] = useState('');
  const [mode, setMode] = useState<ModePaiement>('WAVE');
  const [telSaisi, setTel] = useState<string | null>(null);
  // Le numéro de paiement est celui du profil tant que la personne n'en saisit pas un autre
  const tel = telSaisi ?? (moi ? moi.telephone.replace(/\D/g, '').slice(-9) : '');
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');
  const [cmdId, setCmdId] = useState('');
  const [verifie, setVerifie] = useState(false);

  // Étape « traitement » : l'opérateur confirme la transaction
  useEffect(() => {
    if (etape !== 'traitement' || !lot) return;
    const t = window.setTimeout(() => {
      const lieux = vendeur?.boutique?.retrait.length ? vendeur.boutique.retrait : [lot.commune];
      const lieu = retrait && lieux.includes(retrait) ? retrait : lieux[0];
      const r = actions.commander(lot.id, unites, lieu, { mode, tel });
      if (!r.ok) {
        setErreur(r.erreur);
        setEtape('paiement');
        return;
      }
      setCmdId(r.id ?? '');
      setEtape('ok');
    }, 1800);
    return () => window.clearTimeout(t);
  }, [etape, lot, unites, retrait, mode, tel, vendeur]);

  if (!lot) return null;

  const b = vendeur?.boutique;
  const lieux = b?.retrait.length ? b.retrait : [lot.commune];
  const lieu = retrait && lieux.includes(retrait) ? retrait : lieux[0];
  const sousTotal = unites * lot.prixUnite;
  const peutCommander = moi && moi.role !== 'ADMIN';
  const bornes = (n: number) => Math.min(lot.disponiblesUnites, Math.max(1, n || 1));
  const marque = MODES_PAIEMENT[mode];
  const titres: Record<Etape, string> = { panier: 'Commander', paiement: 'Paiement', validation: `Valider avec ${marque.label}`, traitement: 'Paiement en cours', ok: 'Commande envoyée' };

  const versPaiement = () => {
    setErreur('');
    setEtape('paiement');
  };
  const versValidation = () => {
    if (tel.replace(/\D/g, '').length < 9) return setErreur('Entrez un numéro à 9 chiffres (ex. 77 123 45 67).');
    setErreur('');
    setCode('');
    setEtape('validation');
  };
  const verifierCode = () => {
    if (code !== CODE_DEMO) return setErreur(`Code secret incorrect. En démonstration, utilisez ${CODE_DEMO}.`);
    setErreur('');
    setVerifie(true);
    setEtape('traitement');
  };

  return (
    <Sheet titre={titres[etape]} onClose={onClose}>
      {!moi ? (
        <div className="space-y-4">
          <p className="rounded-2xl bg-coral-soft text-coral-deep p-3 text-sm flex gap-2"><Icon name="info" className="!text-[1.2rem] shrink-0" /> Créez votre compte (30 s) pour commander en toute sécurité.</p>
          <Onboarding roleInitial="ACHETEUR" />
        </div>
      ) : !peutCommander ? (
        <div className="space-y-4 text-center py-2">
          <p className="text-ink-soft">Vous êtes connecté en tant que <strong className="text-ink">conseiller</strong>. Passez sur un profil acheteur ou vendeur pour commander.</p>
          <Link href="/espace" onClick={onClose} className="btn btn-primary">Changer de profil</Link>
        </div>
      ) : etape !== 'ok' && lot.disponiblesUnites < 1 ? (
        <p className="text-center text-ink-soft py-6">Ce produit est épuisé pour le moment.</p>
      ) : (
        <div className="space-y-5">
          {etape !== 'ok' && (
            <ol className="flex items-center gap-1.5" aria-label="Étapes">
              {ETAPES.map((e, i) => (
                <li key={e} className={`h-1.5 flex-1 rounded-full ${i <= ETAPES.indexOf(etape === 'traitement' ? 'validation' : etape) ? 'bg-ocean' : 'bg-ink/10'}`} />
              ))}
            </ol>
          )}

          {/* 1. Panier */}
          {etape === 'panier' && (
            <>
              <div>
                <h3 className="font-semibold text-ink leading-snug">{lot.titre}</h3>
                <p className="text-sm text-ink-soft">{nomAffiche(vendeur)} · {lot.commune}</p>
                <div className="mt-1"><NoteCompacte {...noteDe(state, lot.vendeurId)} /></div>
              </div>

              <div>
                <span className="label">Quantité ({lot.unite})</span>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Diminuer" onClick={() => setUnites((u) => bornes(u - 1))} className="w-12 h-12 rounded-full border border-ink/15 flex items-center justify-center cursor-pointer hover:bg-foam"><Icon name="remove" /></button>
                  <input type="number" inputMode="numeric" min={1} max={lot.disponiblesUnites} value={unites} onChange={(e) => setUnites(bornes(Number(e.target.value)))} aria-label="Quantité" className="field !w-24 !text-center !text-xl font-semibold" />
                  <button type="button" aria-label="Augmenter" onClick={() => setUnites((u) => bornes(u + 1))} className="w-12 h-12 rounded-full border border-ink/15 flex items-center justify-center cursor-pointer hover:bg-foam"><Icon name="add" /></button>
                  <span className="text-sm text-ink-faint">{lot.disponiblesUnites} dispo.</span>
                </div>
              </div>

              <fieldset>
                <legend className="label">Où retirer ?</legend>
                <div className="flex flex-wrap gap-2">
                  {lieux.map((l) => (
                    <button key={l} type="button" aria-pressed={lieu === l} onClick={() => setRetrait(l)} className={`min-h-11 px-4 rounded-full border text-sm font-semibold cursor-pointer ${lieu === l ? 'bg-ocean text-white border-ocean' : 'border-ink/15 text-ink hover:border-ocean/40'}`}>{l}</button>
                  ))}
                </div>
              </fieldset>

              <dl className="rounded-2xl border border-ink/10 px-4 py-2 text-sm divide-y divide-ink/8">
                <div className="flex justify-between py-2.5"><dt className="text-ink-soft">{unites} × {fcfa(lot.prixUnite)}</dt><dd className="font-medium text-ink">{fcfa(sousTotal)}</dd></div>
                <div className="flex justify-between py-3"><dt className="font-semibold text-ink">Total à payer</dt><dd className="font-display text-xl font-semibold text-ocean">{fcfa(sousTotal)}</dd></div>
              </dl>
              <button type="button" onClick={versPaiement} className="btn btn-primary w-full cursor-pointer">Continuer vers le paiement <Icon name="arrow_forward" className="!text-[1.1rem]" /></button>
            </>
          )}

          {/* 2. Choix du moyen de paiement */}
          {etape === 'paiement' && (
            <>
              <div className="rounded-2xl bg-foam p-4 flex items-center justify-between gap-3">
                <span className="text-sm text-ink-soft min-w-0">{unites} × {lot.produit}<br /><span className="text-xs">Retrait : {lieu}</span></span>
                <strong className="font-display text-xl text-ocean shrink-0">{fcfa(sousTotal)}</strong>
              </div>

              <fieldset>
                <legend className="label">Payer avec</legend>
                <div className="grid grid-cols-1 gap-2.5" role="radiogroup">
                  {MODES_LISTE.map((m) => (
                    <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`flex items-center gap-3.5 p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-colors ${mode === m ? 'border-ocean bg-lagoon-soft' : 'border-ink/10 bg-white hover:border-ocean/40'}`}>
                      <Marque mode={m} grand />
                      <span className="min-w-0 flex-1">
                        <strong className="block text-ink">{MODES_PAIEMENT[m].label}</strong>
                        <span className="text-xs text-ink-soft">Paiement depuis votre téléphone</span>
                      </span>
                      <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${mode === m ? 'border-ocean bg-ocean text-white' : 'border-ink/25'}`}>{mode === m && <Icon name="check" className="!text-[0.9rem]" />}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block">
                <span className="label">Numéro {marque.label}</span>
                <div className="flex items-center rounded-2xl border border-ink/15 bg-white focus-within:border-ocean focus-within:ring-4 focus-within:ring-lagoon/20 overflow-hidden">
                  <span className="pl-4 pr-2 text-ink-soft font-semibold border-r border-ink/10 py-3">+221</span>
                  <input value={tel} onChange={(e) => setTel(e.target.value.replace(/[^\d ]/g, ''))} inputMode="tel" autoComplete="tel" placeholder="77 123 45 67" aria-label={`Numéro ${marque.label}`} className="flex-1 min-w-0 px-3 py-3 text-lg outline-none bg-transparent" />
                </div>
              </label>

              <p className="text-xs text-ink-soft flex items-start gap-2"><Icon name="shield" className="!text-[1rem] text-ocean shrink-0 mt-0.5" /> L&apos;argent est bloqué en séquestre et versé au vendeur quand vous confirmez le retrait (commission E-Ndougou {Math.round(TAUX_COMMISSION * 100)} % prélevée sur le vendeur). Remboursé si la commande est refusée.</p>
              <p className="text-xs rounded-xl bg-coral-soft text-coral-deep px-3 py-2 flex items-start gap-2"><Icon name="info" className="!text-[1rem] shrink-0 mt-0.5" /> Mode démonstration : le paiement est simulé, aucun argent réel n&apos;est débité.</p>

              {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
              <div className="flex gap-2.5">
                <button type="button" onClick={() => setEtape('panier')} className="btn btn-outline cursor-pointer">Retour</button>
                <button type="button" onClick={versValidation} className="btn btn-primary flex-1 cursor-pointer">Payer {fcfa(sousTotal)}</button>
              </div>
            </>
          )}

          {/* 3. Validation sur le téléphone (simulation de la demande de l'opérateur) */}
          {etape === 'validation' && (
            <>
              <div className="rounded-3xl p-5 space-y-4 text-center" style={{ backgroundColor: marque.couleur, color: marque.texte }}>
                <div className="flex items-center justify-center gap-2 font-bold text-lg"><Marque mode={mode} /> {marque.label}</div>
                <p className="text-sm opacity-90">Demande de paiement de</p>
                <p className="font-display text-4xl font-semibold">{fcfa(sousTotal)}</p>
                <p className="text-sm opacity-90">à <strong>E-Ndougou</strong> · depuis le +221 {tel.replace(/\D/g, '').slice(-9).replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4')}</p>
              </div>
              <label className="block">
                <span className="label">Code secret {marque.label} (4 chiffres)</span>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                  aria-label="Code secret"
                  className="field !text-center !text-3xl tracking-[0.6em]"
                />
              </label>
              <p className="text-xs text-ink-soft text-center">Démonstration : le code est <strong>{CODE_DEMO}</strong>.</p>
              {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
              <div className="flex gap-2.5">
                <button type="button" onClick={() => { setErreur(''); setEtape('paiement'); }} className="btn btn-outline cursor-pointer">Annuler</button>
                <button type="button" onClick={verifierCode} disabled={code.length < 4} className="btn btn-primary flex-1 cursor-pointer disabled:opacity-50">Confirmer le paiement</button>
              </div>
            </>
          )}

          {/* 4. Traitement */}
          {etape === 'traitement' && (
            <div className="text-center py-8 space-y-4" role="status" aria-live="polite">
              <span className="w-16 h-16 mx-auto rounded-full border-4 border-lagoon-soft border-t-ocean animate-spin block" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-semibold text-ink">{verifie ? `${marque.label} traite votre paiement…` : 'Traitement…'}</p>
                <p className="text-sm text-ink-soft">Ne fermez pas cette fenêtre.</p>
              </div>
            </div>
          )}

          {/* 5. Reçu */}
          {etape === 'ok' && (
            <div className="space-y-4 py-1" role="status">
              <div className="text-center space-y-2">
                <span className="w-16 h-16 rounded-full bg-lagoon-soft text-ocean mx-auto flex items-center justify-center"><Icon name="check_circle" className="!text-[2.2rem]" /></span>
                <h3 className="font-display text-2xl font-semibold text-ink">Paiement réussi</h3>
                <p className="text-ink-soft">{nomAffiche(vendeur)} doit maintenant confirmer votre commande.</p>
              </div>
              <dl className="rounded-2xl border border-ink/10 px-4 py-1 text-sm divide-y divide-ink/8">
                <div className="flex justify-between py-2.5"><dt className="text-ink-soft">Montant</dt><dd className="font-semibold text-ink">{fcfa(sousTotal)}</dd></div>
                <div className="flex justify-between items-center py-2.5"><dt className="text-ink-soft">Payé avec</dt><dd className="flex items-center gap-2 font-semibold text-ink"><Marque mode={mode} />{marque.label}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-ink-soft">Numéro</dt><dd className="font-semibold text-ink">{telMasque(tel)}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-ink-soft">Référence</dt><dd className="font-mono font-semibold text-ink">{refPaiement(mode, cmdId)}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-ink-soft">Situation</dt><dd className="font-semibold text-ocean">Bloqué en séquestre</dd></div>
              </dl>
              <p className="text-xs text-ink-soft text-center">Il sera versé au vendeur à la confirmation du retrait. Paiement simulé (démonstration).</p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link href="/espace" onClick={onClose} className="btn btn-primary flex-1">Suivre ma commande</Link>
                <button type="button" onClick={onClose} className="btn btn-outline flex-1 cursor-pointer">Continuer mes achats</button>
              </div>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}
