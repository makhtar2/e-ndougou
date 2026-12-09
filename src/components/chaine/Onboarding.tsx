'use client';

import React, { useState } from 'react';
import Icon from '@/components/Icon';
import { ROLE_META, Role, Profil } from '@/data/chaine';
import { NouveauProfil, useChaine } from '@/data/chaineStore';

const COMMUNES = ['Ross-Béthio', 'Podor', 'Dagana', 'Diama', 'Saint-Louis', 'Rao / Gandiol', 'Guet Ndar', 'Dakar'];
const ROLES_INSCRIPTION: Role[] = ['VENDEUR', 'ACHETEUR'];
const CODE_DEMO = '1234';

interface Props {
  /** Rôle déjà choisi (par l'introduction) : on saute directement aux informations. */
  roleInitial?: Role;
  /** Appelé après création (profil créé pour un tiers par un conseiller). */
  onCree?: (id: string) => void;
  /** Mode conseiller : crée le profil d'un vendeur sans changer de session. */
  assistePar?: Profil;
  onAnnuler?: () => void;
}

export default function Onboarding({ roleInitial, onCree, assistePar, onAnnuler }: Props) {
  const { state, actions } = useChaine();
  const [etape, setEtape] = useState<1 | 2 | 3>(roleInitial ? 2 : 1);
  const [role, setRole] = useState<Role>(roleInitial ?? 'VENDEUR');
  const [nom, setNom] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [telephone, setTelephone] = useState('');
  const [commune, setCommune] = useState('Ross-Béthio');
  const [genre, setGenre] = useState<'F' | 'H' | undefined>();
  const [jeune, setJeune] = useState(false);
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');

  const valider = () => {
    if (nom.trim().length < 2) return setErreur('Indiquez votre nom.');
    if (telephone.replace(/\D/g, '').length < 9) return setErreur('Numéro de téléphone invalide (9 chiffres).');
    setErreur('');
    if (assistePar) return creer(); // pas de code SMS : le conseiller est sur place
    setEtape(3);
  };

  const creer = () => {
    const input: NouveauProfil = { nom, organisation, role, telephone, commune, genre, jeune, creePar: assistePar?.id };
    const r = actions.creerProfil(input);
    if (r.ok && r.id) onCree?.(r.id);
  };

  const verifierCode = () => {
    if (code !== CODE_DEMO) return setErreur('Code incorrect. En démo, utilisez 1234.');
    creer();
  };

  const demos = state.profils.filter((p) => ['v-samba-diallo', 'v-sina-diagne', 'c-mame-diarra', 'a-fall', 'adm-1'].includes(p.id));

  return (
    <div className="space-y-6">
      <ol className="flex items-center gap-2" aria-label="Étapes">
        {[1, 2, 3].map((n) => (
          <li key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${etape >= n ? 'bg-ocean' : 'bg-ink/10'}`} aria-current={etape === n ? 'step' : undefined} />
        ))}
      </ol>

      {etape === 1 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">{assistePar ? 'Quel type de boutique ouvrez-vous ?' : 'Vous êtes…'}</h2>
            <p className="text-ink-soft mt-1">Vendeurs : votre boutique est créée toute seule, vous n’avez rien à configurer.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Votre rôle">
            {(assistePar ? (['VENDEUR'] as Role[]) : ROLES_INSCRIPTION).map((r) => {
              const m = ROLE_META[r];
              const on = role === r;
              return (
                <button key={r} type="button" role="radio" aria-checked={on} onClick={() => setRole(r)} className={`text-left p-4 rounded-2xl border-2 transition-colors cursor-pointer flex gap-3.5 ${on ? 'border-ocean bg-lagoon-soft' : 'border-ink/10 bg-white hover:border-ocean/40'}`}>
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${m.tone}`}>
                    <Icon name={m.icon} className="!text-[1.4rem]" />
                  </span>
                  <span>
                    <strong className="block text-ink">{m.label}</strong>
                    <span className="text-sm text-ink-soft">{m.tagline}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-3">
            {onAnnuler && (
              <button type="button" onClick={onAnnuler} className="btn btn-outline cursor-pointer">Annuler</button>
            )}
            <button type="button" onClick={() => setEtape(2)} className="btn btn-primary flex-1 cursor-pointer">
              Continuer <Icon name="arrow_forward" className="!text-[1.1rem]" />
            </button>
          </div>

          {!assistePar && (
            <div className="pt-5 border-t border-ink/10">
              <h3 className="font-semibold text-ink">Découvrir la démo</h3>
              <p className="text-sm text-ink-soft mb-3">Entrez directement avec un profil existant pour voir chaque tableau de bord.</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demos.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => actions.connecter(p.id)} className="w-full text-left p-3 rounded-xl bg-white border border-ink/10 hover:border-ocean/50 flex items-center gap-3 cursor-pointer">
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${ROLE_META[p.role].tone}`}>
                        <Icon name={ROLE_META[p.role].icon} className="!text-[1.1rem]" />
                      </span>
                      <span className="min-w-0">
                        <strong className="block text-sm text-ink truncate">{p.organisation || p.nom}</strong>
                        <span className="text-xs text-ink-faint">{ROLE_META[p.role].label}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {etape === 2 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">{assistePar ? 'Informations du vendeur' : 'Vos informations'}</h2>
            <p className="text-ink-soft mt-1">Saisies une seule fois : elles servent pour votre boutique et vos commandes.</p>
          </div>
          <label className="block"><span className="label">Nom et prénom *</span><input className="field" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="name" placeholder="Ex : Ibrahima Diop" /></label>
          <label className="block"><span className="label">{'Nom de la boutique (optionnel)'}</span><input className="field" value={organisation} onChange={(e) => setOrganisation(e.target.value)} placeholder="Ex : GIE Bokk Jom" /></label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block"><span className="label">Téléphone *</span><input className="field" type="tel" inputMode="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} autoComplete="tel" placeholder="77 612 60 19" /></label>
            <label className="block"><span className="label">Commune</span>
              <select className="field" value={commune} onChange={(e) => setCommune(e.target.value)}>{COMMUNES.map((c) => <option key={c}>{c}</option>)}</select>
            </label>
          </div>
          <fieldset className="rounded-2xl bg-foam p-4 space-y-3">
            <legend className="px-1 text-sm font-semibold text-ink">Pour mesurer l’impact (facultatif)</legend>
            <div className="flex gap-2" role="radiogroup" aria-label="Genre">
              {([['F', 'Une femme'], ['H', 'Un homme']] as const).map(([g, l]) => (
                <button key={g} type="button" role="radio" aria-checked={genre === g} onClick={() => setGenre(genre === g ? undefined : g)} className={`min-h-10 px-4 rounded-full text-sm font-medium cursor-pointer ${genre === g ? 'bg-ocean text-white' : 'bg-white border border-ink/15 text-ink-soft'}`}>{l}</button>
              ))}
            </div>
            <label className="flex items-center gap-3 min-h-10 cursor-pointer"><input type="checkbox" className="w-5 h-5 accent-ocean" checked={jeune} onChange={(e) => setJeune(e.target.checked)} /><span className="text-sm text-ink-soft">J’ai moins de 35 ans</span></label>
          </fieldset>
          {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => (roleInitial ? onAnnuler?.() : setEtape(1))} className="btn btn-outline cursor-pointer">Retour</button>
            <button type="button" onClick={valider} className="btn btn-primary flex-1 cursor-pointer">{assistePar ? 'Ouvrir la boutique' : 'Recevoir mon code SMS'}</button>
          </div>
        </section>
      )}

      {etape === 3 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">Confirmez votre numéro</h2>
            <p className="text-ink-soft mt-1">Un code à 4 chiffres a été envoyé au {telephone}.</p>
          </div>
          <p className="text-sm bg-coral-soft text-coral-deep rounded-xl px-3 py-2 flex items-center gap-2"><Icon name="info" className="!text-[1.1rem] shrink-0" /> Démo : le code est <strong>1234</strong> (aucun SMS réel n’est envoyé).</p>
          <label className="block"><span className="label">Code de vérification</span><input className="field !text-center !text-2xl tracking-[0.6em]" inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus aria-label="Code à 4 chiffres" /></label>
          {erreur && <p role="alert" className="text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{erreur}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => { setEtape(2); setErreur(''); }} className="btn btn-outline cursor-pointer">Retour</button>
            <button type="button" onClick={verifierCode} disabled={code.length < 4} className="btn btn-primary flex-1 cursor-pointer disabled:opacity-50">{role === 'ACHETEUR' ? 'Créer mon compte' : 'Ouvrir ma boutique'}</button>
          </div>
        </section>
      )}
    </div>
  );
}
