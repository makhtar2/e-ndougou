'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import Profil from '@/components/chaine/Onboarding';
import { SceneChaine, SceneQr, SceneVente, SceneVoix } from '@/components/onboarding/Scenes';
import { ROLE_META, Role, nomAffiche } from '@/data/chaine';
import { actions, useChaine } from '@/data/chaineStore';

const FLAG = 'walo_onboarded_v1';
const LANG = 'walo_lang';
const OUVRIR = 'walo-onboarding-open';

type Lang = 'wo' | 'fr';
type Phase = 'splash' | 'langue' | 'slides' | 'role' | 'profil' | 'fin';

/* ───────────── état « déjà vu » (localStorage, sans flash d'hydratation) ───────────── */
const abonner = (cb: () => void) => {
  window.addEventListener('storage', cb);
  window.addEventListener(OUVRIR, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(OUVRIR, cb);
  };
};
const dejaVu = () => {
  try {
    return localStorage.getItem(FLAG) === '1';
  } catch {
    return true;
  }
};

export function langueChoisie(): Lang {
  try {
    return localStorage.getItem(LANG) === 'fr' ? 'fr' : 'wo';
  } catch {
    return 'wo';
  }
}

/** Rouvre l'introduction depuis n'importe où (ex. page Assistance). */
export function rouvrirIntroduction() {
  try {
    localStorage.removeItem(FLAG);
  } catch {
    /* stockage indisponible */
  }
  window.dispatchEvent(new Event(OUVRIR));
}

/* ───────────── textes ───────────── */
const T = {
  fr: {
    langueTitre: 'Quelle langue ?',
    langueSous: 'Vous pourrez la changer à tout moment.',
    passer: 'Passer',
    suivant: 'Suivant',
    commencer: 'Commencer',
    slides: [
      { titre: 'Vendez au juste prix', texte: 'Ouvrez votre boutique et fixez votre prix. Les acheteurs commandent directement chez vous, sans bana-bana.' },
      { titre: 'Payé au retrait', texte: "L'argent de l'acheteur est bloqué en sécurité. Il vous est versé dès que la commande est retirée." },
      { titre: 'Dites-le, WALIA publie', texte: 'Dites « Dama am 50 sacs soble ci Podor » : le produit est ajouté, en wolof ou en français.' },
      { titre: 'Votre boutique, votre lien', texte: 'Partagez-la sur WhatsApp ou collez l’affiche QR à votre étal : vos clients commandent chez vous.' },
    ],
    roleTitre: 'Vous êtes…',
    roleSous: 'Un seul compte, adapté à votre métier.',
    explorer: 'Explorer sans compte',
    demo: 'Voir avec un profil de démonstration',
    retour: 'Retour',
    bienvenue: 'Bienvenue',
    finTexte: 'Votre profil est prêt. Vos prochaines annonces et commandes seront préremplies.',
    ouvrir: 'Ouvrir mon espace',
    splash: 'Du fleuve, de la mer et du champ',
  },
  wo: {
    langueTitre: 'Kan làkk nga bëgg ?',
    langueSous: 'Mën nga ko soppi saa su ne.',
    passer: 'Bàyyi',
    suivant: 'Ci kanam',
    commencer: 'Tàmbali',
    slides: [
      { titre: 'Jaay ci njëg bu jub', texte: 'Yëkkatil sa mbey, tànn sa njëg. Jëndkat yi dinañu la woo ci sa boppam, amul bana-bana.' },
      { titre: 'Dinga jot sa xaalis', texte: 'Xaalisu jëndkat bi dina des ci séquestre. Dinga ko jot bu lot bi agsee.' },
      { titre: 'WALIA, produit bi pare na', texte: 'Wax « Dama am 50 saaku soble ci Podor » : annonce bi ngi ñëw, wolof walla français.' },
      { titre: 'QR ci lot bu nekk', texte: 'Fu mu jóge, fu ñu ko soppi, fu mu jaar : scan ko te gis yépp.' },
    ],
    roleTitre: 'Yaw, kan nga ?',
    roleSous: 'Benn compte, nga ko defar ci sa liggéey.',
    explorer: 'Xool ci amul compte',
    demo: 'Xool ak profil démo',
    retour: 'Dellu',
    bienvenue: 'Dalal ak jàmm',
    finTexte: 'Sa profil pare na. Sa butik bi ubbi na. Wàll ko ak say kiliyaan.',
    ouvrir: 'Ubbi sa espace',
    splash: 'Jën ak mbay',
  },
} as const;

const ROLES: Role[] = ['VENDEUR', 'ACHETEUR'];
const SCENES = [SceneVente, SceneChaine, SceneVoix, SceneQr];

export default function OnboardingFlow() {
  const pathname = usePathname();
  const router = useRouter();
  const { moi } = useChaine();
  const vu = useSyncExternalStore(abonner, dejaVu, () => true);

  const [phase, setPhase] = useState<Phase>('splash');
  const [lang, setLang] = useState<Lang>('wo');
  const [index, setIndex] = useState(0);
  const [role, setRole] = useState<Role>('VENDEUR');
  const [creeId, setCreeId] = useState<string | null>(null);
  const piste = useRef<HTMLDivElement>(null);
  const t = T[lang];

  const exclu = pathname.startsWith('/admin') || pathname.startsWith('/lot/');
  const enCours = phase !== 'splash';
  const visible = !vu && !exclu && (enCours || !moi);

  const terminer = useCallback(
    (destination?: string) => {
      try {
        localStorage.setItem(FLAG, '1');
        localStorage.setItem(LANG, lang);
      } catch {
        /* stockage indisponible */
      }
      window.dispatchEvent(new Event(OUVRIR));
      setPhase('splash');
      setIndex(0);
      if (destination) router.push(destination);
    },
    [lang, router]
  );

  // Écran de lancement puis choix de la langue
  useEffect(() => {
    if (!visible || phase !== 'splash') return;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => setPhase('langue'), reduit ? 400 : 1700);
    return () => window.clearTimeout(id);
  }, [visible, phase]);

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [visible]);

  if (!visible) return null;

  const choisirLangue = (l: Lang) => {
    setLang(l);
    try {
      localStorage.setItem(LANG, l);
    } catch {
      /* stockage indisponible */
    }
    setPhase('slides');
  };

  const aller = (i: number) => {
    const el = piste.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    setIndex(i);
  };

  const suivant = () => (index < 3 ? aller(index + 1) : setPhase('role'));

  const retour = (p: Phase) => (
    <button type="button" onClick={() => setPhase(p)} aria-label={t.retour} className="w-11 h-11 -ml-2 rounded-full hover:bg-ink/5 flex items-center justify-center cursor-pointer">
      <Icon name="arrow_back" className="!text-[1.4rem]" />
    </button>
  );

  return (
    <div className="onb-wrap fixed inset-0 z-[100] md:bg-abyss md:flex md:items-center md:justify-center md:p-6" role="dialog" aria-modal="true" aria-label="Bienvenue sur E-Ndougou">
      <div className="onb-card relative h-full w-full md:max-w-[26rem] md:h-[min(47rem,94dvh)] md:rounded-[2rem] md:shadow-[0_40px_90px_-20px_rgba(0,0,0,0.6)] bg-foam overflow-hidden flex flex-col">
        {/* ───────── Lancement ───────── */}
        {phase === 'splash' && (
          <div className="absolute inset-0 bg-abyss flex flex-col items-center justify-center text-white">
            <div className="field-pattern absolute inset-0 opacity-30" aria-hidden="true" />
            <div className="relative animate-scaleUp">
              <Image src="/logo.png" alt="" width={112} height={112} priority className="w-28 h-28 rounded-[1.9rem] shadow-2xl" />
            </div>
            <h1 className="relative font-display text-4xl font-semibold mt-6 animate-rise [animation-delay:.15s]">E-Ndougou</h1>
            <p className="relative text-white/75 mt-1 animate-rise [animation-delay:.3s]">{t.splash}</p>
            <div className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))] w-28 h-1 rounded-full bg-white/20 overflow-hidden" aria-hidden="true">
              <div className="h-full bg-coral rounded-full animate-[chargement_1.6s_ease-in-out_forwards]" />
            </div>
          </div>
        )}

        {/* ───────── Langue ───────── */}
        {phase === 'langue' && (
          <div className="flex-1 flex flex-col px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] animate-fadeIn">
            <div className="flex-1 flex flex-col justify-center gap-8">
              <div className="bg-white rounded-3xl p-3 w-fit shadow-md">
                <Image src="/logo.png" alt="" width={52} height={52} className="w-13 h-13 object-contain" />
              </div>
              <div className="space-y-2">
                <h1 className="h-display text-4xl text-ink text-balance">Kan làkk nga bëgg ?</h1>
                <p className="text-ink-soft text-lg">Quelle langue ?</p>
              </div>
              <div className="onb-langues space-y-3">
                {([['wo', 'Wolof', 'Salaam aleekum'], ['fr', 'Français', 'Bonjour']] as const).map(([l, nom, salut]) => (
                  <button key={l} type="button" onClick={() => choisirLangue(l)} className="w-full text-left rounded-3xl bg-white border-2 border-ink/10 hover:border-ocean active:scale-[0.98] transition-all px-5 py-4 flex items-center justify-between cursor-pointer shadow-sm">
                    <span>
                      <strong className="block font-display text-2xl font-semibold text-ink">{nom}</strong>
                      <span className="text-ink-soft">{salut}</span>
                    </span>
                    <Icon name="arrow_forward" className="text-ocean !text-[1.4rem]" />
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => terminer()} className="min-h-11 text-sm font-semibold text-ink-soft hover:text-ink cursor-pointer">
              Explorer sans compte · Xool ci amul compte
            </button>
          </div>
        )}

        {/* ───────── Slides ───────── */}
        {phase === 'slides' && (
          <div className="flex-1 flex flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] animate-fadeIn min-h-0">
            <div className="flex items-center justify-between px-4 h-12">
              {retour('langue')}
              <button type="button" onClick={() => setPhase('role')} className="min-h-11 px-3 text-sm font-semibold text-ink-soft hover:text-ink cursor-pointer">{t.passer}</button>
            </div>
            <div
              ref={piste}
              onScroll={(e) => {
                const el = e.currentTarget;
                setIndex(Math.round(el.scrollLeft / el.clientWidth));
              }}
              className="flex-1 min-h-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
              aria-roledescription="carrousel"
            >
              {t.slides.map((s, i) => {
                const Scene = SCENES[i];
                return (
                  <section key={s.titre} className="onb-slide snap-center shrink-0 w-full h-full flex flex-col justify-center gap-7 px-6" aria-roledescription="diapositive" aria-label={`${i + 1} / 4`}>
                    <div className="onb-art aspect-[320/260] w-full max-h-[42dvh] mx-auto rounded-[1.75rem] shadow-[0_24px_50px_-24px_rgba(7,46,64,0.5)] overflow-hidden">
                      <Scene />
                    </div>
                    <div className="space-y-3">
                      <h2 className="h-display text-[2rem] text-ink text-balance">{s.titre}</h2>
                      <p className="text-ink-soft text-[1.05rem] leading-relaxed">{s.texte}</p>
                    </div>
                  </section>
                );
              })}
            </div>
            <div className="px-6 pt-4 space-y-5">
              <div className="flex items-center justify-center gap-2" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-ocean' : 'w-2 bg-ink/15'}`} />
                ))}
              </div>
              <button type="button" onClick={suivant} className="btn btn-primary w-full !py-4 !text-base cursor-pointer">
                {index < 3 ? t.suivant : t.commencer}
                <Icon name="arrow_forward" className="!text-[1.2rem]" />
              </button>
            </div>
          </div>
        )}

        {/* ───────── Rôle ───────── */}
        {phase === 'role' && (
          <div className="flex-1 flex flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-fadeIn min-h-0">
            <div className="px-4 h-12 flex items-center">{retour('slides')}</div>
            <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-5">
              <div className="space-y-1.5">
                <h2 className="h-display text-[2rem] text-ink">{t.roleTitre}</h2>
                <p className="text-ink-soft">{t.roleSous}</p>
              </div>
              <ul className="space-y-3">
                {ROLES.map((r) => {
                  const m = ROLE_META[r];
                  return (
                    <li key={r}>
                      <button
                        type="button"
                        onClick={() => {
                          setRole(r);
                          setPhase('profil');
                        }}
                        className="w-full text-left bg-white rounded-3xl border-2 border-ink/10 hover:border-ocean active:scale-[0.98] transition-all p-4 flex items-center gap-4 cursor-pointer shadow-sm"
                      >
                        <span className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${m.tone}`}><Icon name={m.icon} className="!text-[1.8rem]" /></span>
                        <span className="min-w-0 flex-1">
                          <strong className="block text-ink text-lg leading-tight">{m.label}</strong>
                          <span className="text-sm text-ink-soft leading-snug">{m.tagline}</span>
                        </span>
                        <Icon name="arrow_forward" className="text-ink-faint shrink-0" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="px-6 pt-2 grid gap-1">
              <button
                type="button"
                onClick={() => {
                  actions.connecter('v-samba-diallo');
                  terminer('/espace');
                }}
                className="min-h-11 text-sm font-semibold text-ocean hover:underline cursor-pointer"
              >
                {t.demo}
              </button>
              <button type="button" onClick={() => terminer()} className="min-h-11 text-sm font-semibold text-ink-soft hover:text-ink cursor-pointer">{t.explorer}</button>
            </div>
          </div>
        )}

        {/* ───────── Profil ───────── */}
        {phase === 'profil' && (
          <div className="flex-1 flex flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-fadeIn min-h-0">
            <div className="px-4 h-12 flex items-center">{retour('role')}</div>
            <div className="flex-1 overflow-y-auto px-6 pb-4">
              <Profil
                roleInitial={role}
                onAnnuler={() => setPhase('role')}
                onCree={(id) => {
                  setCreeId(id);
                  setPhase('fin');
                }}
              />
            </div>
          </div>
        )}

        {/* ───────── Fin ───────── */}
        {phase === 'fin' && <Fin t={t} creeId={creeId} onOuvrir={() => terminer('/espace')} />}
      </div>
    </div>
  );
}

function Fin({ t, creeId, onOuvrir }: { t: (typeof T)[Lang]; creeId: string | null; onOuvrir: () => void }) {
  const { state } = useChaine();
  const p = state.profils.find((x) => x.id === creeId);
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] gap-6 bg-ocean text-white animate-fadeIn">
      <span className="w-24 h-24 rounded-full bg-white text-ocean flex items-center justify-center animate-scaleUp">
        <Icon name="check" className="!text-[3.2rem]" />
      </span>
      <div className="space-y-2">
        <h2 className="h-display text-4xl animate-rise">{t.bienvenue}{p ? `, ${(p.nom.split(' ')[0] || nomAffiche(p))}` : ''}</h2>
        <p className="text-white/80 text-lg leading-relaxed animate-rise [animation-delay:.12s]">{t.finTexte}</p>
      </div>
      <button type="button" onClick={onOuvrir} className="btn btn-coral w-full !py-4 !text-base cursor-pointer animate-rise [animation-delay:.24s]">
        {t.ouvrir} <Icon name="arrow_forward" className="!text-[1.2rem]" />
      </button>
    </div>
  );
}
