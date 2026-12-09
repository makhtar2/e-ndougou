'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Sheet from '@/components/chaine/Sheet';
import Onboarding from '@/components/chaine/Onboarding';
import { BarChart, HBars } from '@/components/chaine/Charts';
import { CommandesPanel, actionsPour } from '@/components/chaine/Commandes';
import MaBoutique, { BandeauBoutique } from '@/components/boutique/MaBoutique';
import AjoutProduit from '@/components/boutique/AjoutProduit';
import { basculerTexte, texteGrand } from '@/lib/preferences';
import PartagerBoutique from '@/components/boutique/PartagerBoutique';
import { ChaineState, Commande, Profil, ROLE_META, Role, STATUT_META, boutiqueParDefaut, depuis, estVendeur, noteDe, TAUX_COMMISSION, commandesDuProfil, dashboardDe, fcfa, impactDe, lotDe, nomAffiche } from '@/data/chaine';
import { actions, useChaine, useSynchro } from '@/data/chaineStore';
import { toast } from '@/components/Toaster';
import BoutonNotifications from '@/components/BoutonNotifications';
import { NoteCompacte } from '@/components/Etoiles';

/** Un profil créé sur cet appareil porte un jeton : on ne propose pas les profils des autres personnes. */
const hasToken = (id: string) => {
  try {
    return Boolean(localStorage.getItem(`walo_token_${id}`));
  } catch {
    return false;
  }
};

type Onglet = 'bord' | 'commandes' | 'boutique' | 'chiffres' | 'reseau';

const ONGLETS_VENDEUR: { key: Onglet; label: string; icon: string }[] = [
  { key: 'bord', label: 'Accueil', icon: 'home' },
  { key: 'commandes', label: 'Commandes', icon: 'shopping_bag' },
  { key: 'boutique', label: 'Boutique', icon: 'storefront' },
];

const ONGLETS: Record<Role, { key: Onglet; label: string; icon: string }[]> = {
  VENDEUR: ONGLETS_VENDEUR,
  ACHETEUR: [{ key: 'commandes', label: 'Mes achats', icon: 'shopping_bag' }],
  ADMIN: [{ key: 'chiffres', label: 'Pilotage', icon: 'insights' }, { key: 'commandes', label: 'Toutes les commandes', icon: 'shopping_bag' }, { key: 'reseau', label: 'Réseau & impact', icon: 'groups' }],
};

function KpiCard({ k }: { k: ReturnType<typeof dashboardDe>['kpis'][number] }) {
  return (
    <div className="card !rounded-2xl p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="w-9 h-9 rounded-lg bg-lagoon-soft text-ocean flex items-center justify-center"><Icon name={k.icon} className="!text-[1.2rem]" /></span>
        {k.trend !== undefined && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${k.trend >= 0 ? 'bg-lagoon-soft text-ocean' : 'bg-rose-100 text-rose-800'}`}>{k.trend >= 0 ? '+' : ''}{k.trend} %</span>
        )}
      </div>
      <p className="font-display text-2xl font-semibold text-ink leading-tight break-words">{k.value}</p>
      <div><p className="text-sm font-medium text-ink">{k.label}</p>{k.hint && <p className="text-xs text-ink-faint">{k.hint}</p>}</div>
    </div>
  );
}

function CommandesStrip({ state, moi }: { state: ChaineState; moi: Profil }) {
  const mes = commandesDuProfil(state, moi);
  const compte = (st: Commande['statut']) => mes.filter((c) => c.statut === st).length;
  const etapes = [
    { icon: 'pending', label: 'À confirmer', value: compte('DEMANDEE') },
    { icon: 'inventory', label: 'À retirer', value: compte('CONFIRMEE') },
    { icon: 'verified', label: 'Retirées', value: compte('RETIREE') },
  ];
  return (
    <ul className="grid grid-cols-3 gap-3" aria-label="Mes commandes en un coup d’œil">
      {etapes.map((e) => (
        <li key={e.label} className="card !rounded-2xl p-3.5 flex flex-col items-center text-center gap-1">
          <span className="w-10 h-10 rounded-full bg-ocean text-white flex items-center justify-center"><Icon name={e.icon} className="!text-[1.15rem]" /></span>
          <strong className="font-display text-2xl text-ink leading-none">{e.value}</strong>
          <span className="text-xs text-ink-soft leading-tight">{e.label}</span>
        </li>
      ))}
    </ul>
  );
}

function Tuile({ icon, titre, wolof, onClick, href, badge, accent }: { icon: string; titre: string; wolof: string; onClick?: () => void; href?: string; badge?: number; accent?: boolean }) {
  const cls = `relative rounded-3xl p-4 min-h-[8.5rem] flex flex-col items-start justify-between text-left cursor-pointer active:scale-[0.98] transition-transform ${accent ? 'bg-ocean text-white' : 'card'}`;
  const contenu = (
    <>
      <span className={`w-14 h-14 rounded-2xl flex items-center justify-center ${accent ? 'bg-white/20' : 'bg-lagoon-soft text-ocean'}`}><Icon name={icon} className="!text-[2rem]" /></span>
      <span>
        <strong className={`block text-lg leading-tight ${accent ? '' : 'text-ink'}`}>{titre}</strong>
        <span className={`block text-sm ${accent ? 'text-white/80' : 'text-ink-soft'}`}>{wolof}</span>
      </span>
      {!!badge && <span className="absolute top-3 right-3 min-w-7 h-7 px-2 rounded-full bg-coral text-[#3a1405] text-sm font-bold flex items-center justify-center">{badge}</span>}
    </>
  );
  return href ? <Link href={href} className={cls}>{contenu}</Link> : <button type="button" onClick={onClick} className={cls}>{contenu}</button>;
}

/** Accueil du vendeur : quatre gestes, gros et clairs, avec le nom en wolof dessous. */
function AccueilVendeur({ state, moi, aller }: { state: ChaineState; moi: Profil; aller: (o: Onglet) => void }) {
  const [ajout, setAjout] = useState(false);
  const [grand, setGrand] = useState(() => (typeof window === 'undefined' ? false : texteGrand()));
  const aConfirmer = commandesDuProfil(state, moi).filter((c) => c.statut === 'DEMANDEE' && c.vendeurId === moi.id).length;
  const b = moi.boutique ?? boutiqueParDefaut(moi);
  const nbProduits = state.lots.filter((l) => l.vendeurId === moi.id && l.disponiblesUnites > 0).length;
  return (
    <div className="space-y-5">
      <BandeauBoutique moi={moi} state={state} />
      <div className="grid grid-cols-2 gap-3">
        <Tuile accent icon="add_a_photo" titre="Ajouter un produit" wolof="Yokk benn jëf" onClick={() => setAjout(true)} />
        <Tuile icon="shopping_bag" titre="Mes commandes" wolof="Ndigal yi" onClick={() => aller('commandes')} badge={aConfirmer} />
        <Tuile icon="storefront" titre="Ma boutique" wolof="Sama butik" onClick={() => aller('boutique')} badge={nbProduits || undefined} />
        <Tuile icon="mic" titre="Parler à WALIA" wolof="Wax ak WALIA" onClick={() => window.dispatchEvent(new Event('open-walo-voice'))} />
      </div>
      <CommandesStrip state={state} moi={moi} />
      <section className="card !rounded-3xl p-5 space-y-3">
        <h2 className="font-semibold text-ink">Envoyer ma boutique à mes clients</h2>
        <PartagerBoutique boutique={b} />
      </section>
      <button type="button" onClick={() => setGrand(basculerTexte())} aria-pressed={grand} className="w-full min-h-12 rounded-2xl border border-ink/15 text-sm font-semibold text-ink-soft flex items-center justify-center gap-2 cursor-pointer hover:bg-white">
        <Icon name="text_fields" className="!text-[1.3rem]" /> {grand ? 'Revenir au texte normal' : 'Agrandir le texte'}
      </button>
      {ajout && <AjoutProduit moi={moi} onClose={() => setAjout(false)} />}
    </div>
  );
}

/** Derniers événements des commandes du profil. */
function ActiviteRecente({ state, moi }: { state: ChaineState; moi: Profil }) {
  const evenements = commandesDuProfil(state, moi)
    .flatMap((c) => c.evenements.map((e) => ({ ...e, ref: c.ref })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);
  if (evenements.length === 0) return null;
  return (
    <section className="card !rounded-3xl p-5" aria-label="Activité récente">
      <h2 className="font-semibold text-ink mb-3">Activité récente</h2>
      <ul className="space-y-3">
        {evenements.map((e, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-full bg-foam text-ocean flex items-center justify-center shrink-0 mt-0.5">
              <Icon name={e.role === 'SYSTEME' ? 'check' : ROLE_META[e.role].icon} className="!text-[1rem]" />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-ink leading-snug">{e.label}</p>
              <p className="text-xs text-ink-faint">{e.acteur} · {e.ref} · {depuis(e.date)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Bord({ state, moi, aller, chiffres }: { state: ChaineState; moi: Profil; aller: (o: Onglet) => void; chiffres?: boolean }) {
  const d = dashboardDe(state, moi);
  const [msg, setMsg] = useState('');
  const todo = commandesDuProfil(state, moi)
    .map((c) => ({ c, a: actionsPour(c, moi, () => {}).find((x) => x.primaire) }))
    .filter((x): x is { c: Commande; a: NonNullable<typeof x.a> } => Boolean(x.a))
    .slice(0, 5);

  return (
    <div className="space-y-5">
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">{d.kpis.map((k) => <li key={k.label}><KpiCard k={k} /></li>)}</ul>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <section className="card !rounded-3xl p-5 lg:col-span-3">
          <h2 className="font-semibold text-ink mb-4">{d.serieTitre}</h2>
          <BarChart data={d.serie} titre={d.serieTitre} unite={d.serieUnite} />
        </section>
        <section className="card !rounded-3xl p-5 lg:col-span-2">
          <h2 className="font-semibold text-ink mb-4">{d.repartitionTitre}</h2>
          <HBars data={d.repartition} suffix={d.repartitionSuffix} />
        </section>
      </div>

      <section className="card !rounded-3xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-ink">À faire maintenant</h2>
          <button type="button" onClick={() => aller('commandes')} className="min-h-11 px-2 -mr-2 text-sm font-semibold text-ocean hover:underline cursor-pointer">Tout voir</button>
        </div>
        {msg && <p role="alert" className="text-sm text-rose-800 bg-rose-50 rounded-xl px-3 py-2 mb-3">{msg}</p>}
        {todo.length === 0 ? (
          <p className="text-sm text-ink-soft py-4 text-center">Rien d’urgent. {moi.role === 'ACHETEUR' ? 'Découvrez de nouveaux produits sur le marché.' : 'Vous êtes à jour.'}</p>
        ) : (
          <ul className="divide-y divide-ink/8">
            {todo.map(({ c, a }) => (
              <li key={c.id} className="py-3 flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-ink truncate">{lotDe(state, c.lotId)?.produit}</p>
                  <p className="text-xs text-ink-faint">{c.ref} · {STATUT_META[c.statut].label} · {fcfa(c.sousTotal)}</p>
                </div>
                <button type="button" onClick={() => { const r = a.run(); setMsg(r.ok ? '' : r.erreur ?? ''); if (r.ok && a.succes) toast(a.succes); if (!r.ok) toast(r.erreur ?? 'Action impossible.', 'err'); }} className="btn btn-primary !py-2 !px-4 !text-sm cursor-pointer shrink-0">
                  <Icon name={a.icon} className="!text-[1.1rem]" /><span className="hidden sm:inline">{a.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {moi.role === 'ACHETEUR' && (
          <Link href="/marche" className="btn btn-outline w-full !py-2.5 !text-sm mt-3"><Icon name="storefront" className="!text-[1.1rem]" /> Voir le marché</Link>
        )}
      </section>

      {!chiffres && <ActiviteRecente state={state} moi={moi} />}
    </div>
  );
}

interface Rappel { id: number; nom: string; tel: string; commune: string; date: string }

function Reseau({ state, moi }: { state: ChaineState; moi: Profil }) {
  const [assiste, setAssiste] = useState(false);
  const [rappels, setRappels] = useState<Rappel[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('walo_rappels') || '[]');
    } catch {
      return [];
    }
  });
  const traiter = (id: number) => {
    const reste = rappels.filter((r) => r.id !== id);
    setRappels(reste);
    try {
      localStorage.setItem('walo_rappels', JSON.stringify(reste));
    } catch {
      /* stockage indisponible */
    }
  };
  const imp = impactDe(state);
  const livrees = state.commandes.filter((c) => c.statut === 'RETIREE');
  const commissions = livrees.reduce((t, c) => t + c.commission, 0);
  const acteurs = state.profils.filter((p) => p.role !== 'ADMIN');
  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Indicateurs d’impact">
        {[
          { l: 'Femmes parmi les acteurs', v: `${imp.femmesPct} %`, i: 'groups' },
          { l: 'Jeunes (moins de 35 ans)', v: `${imp.jeunesPct} %`, i: 'spa' },
          { l: 'Emplois soutenus (estimé)', v: String(imp.emploisEstimes), i: 'handshake' },
          { l: 'Pertes évitées (estimé)', v: `${(imp.pertesEviteesKg / 1000).toFixed(1)} t`, i: 'recycling' },
        ].map((x) => (
          <div key={x.l} className="card !rounded-2xl p-4 flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-lagoon-soft text-ocean flex items-center justify-center shrink-0"><Icon name={x.i} className="!text-[1.4rem]" /></span>
            <div><p className="font-display text-2xl font-semibold text-ink leading-tight">{x.v}</p><p className="text-xs text-ink-soft">{x.l}</p></div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="card !rounded-3xl p-5">
          <h2 className="font-semibold text-ink mb-4">Acteurs par métier</h2>
          <HBars data={imp.acteursParRole} />
          <p className="text-xs text-ink-faint mt-4">{imp.kgVendus.toLocaleString('fr-FR')} kg vendus via des boutiques E-Ndougou.</p>
        </section>
        <section className="card !rounded-3xl p-5 space-y-3">
          <h2 className="font-semibold text-ink">Modèle économique</h2>
          <ul className="text-sm space-y-2.5">
            <li className="flex justify-between gap-3"><span className="text-ink-soft">Commission sur chaque vente retirée ({Math.round(TAUX_COMMISSION * 100)} %)</span><strong className="text-ink">{fcfa(commissions)}</strong></li>
            <li className="flex justify-between gap-3"><span className="text-ink-soft">Abonnement pro (acheteurs) · 10 000 FCFA/mois</span><strong className="text-ink">{fcfa(Math.max(0, state.profils.filter((p) => p.role === 'ACHETEUR').length) * 10000)}/mois</strong></li>
            <li className="flex justify-between gap-3"><span className="text-ink-soft">Boutique en vedette sur le marché</span><strong className="text-ink">à venir</strong></li>
          </ul>
        </section>
      </div>

      {rappels.length > 0 && (
        <section className="card !rounded-3xl p-5" aria-label="Demandes de rappel">
          <h2 className="font-semibold text-ink mb-3">Demandes d’inscription à rappeler ({rappels.length})</h2>
          <ul className="divide-y divide-ink/8">
            {rappels.map((r) => (
              <li key={r.id} className="py-2.5 flex items-center gap-3">
                <span className="min-w-0 flex-1"><strong className="block text-sm text-ink">{r.nom}</strong><span className="text-xs text-ink-faint">{r.commune} · {r.tel}</span></span>
                <a href={`tel:${r.tel.replace(/\s/g, '')}`} className="btn btn-outline !py-1.5 !px-3 !text-sm"><Icon name="phone" className="!text-[1rem]" />Appeler</a>
                <button type="button" onClick={() => traiter(r.id)} className="btn btn-primary !py-1.5 !px-3 !text-sm cursor-pointer">Traité</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card !rounded-3xl p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold text-ink">Acteurs du réseau ({acteurs.length})</h2>
          <button type="button" onClick={() => setAssiste(true)} className="btn btn-primary !py-2 !px-4 !text-sm cursor-pointer"><Icon name="add" className="!text-[1.1rem]" /> Ouvrir une boutique</button>
        </div>
        <ul className="divide-y divide-ink/8">
          {acteurs.slice(0, 40).map((p) => (
            <li key={p.id} className="py-2.5 flex items-center gap-3">
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${ROLE_META[p.role].tone}`}><Icon name={ROLE_META[p.role].icon} className="!text-[1.1rem]" /></span>
              <span className="min-w-0 flex-1"><strong className="block text-sm text-ink truncate">{nomAffiche(p)}</strong><span className="text-xs text-ink-faint">{ROLE_META[p.role].label} · {p.commune}{p.creePar && ' · inscrit par un conseiller'}</span></span>
              {p.verifie ? <Icon name="verified" className="!text-[1.2rem] text-lagoon" /> : <span className="text-[11px] text-ink-faint">non vérifié</span>}
            </li>
          ))}
        </ul>
      </section>

      {assiste && (
        <Sheet titre="Ouvrir une boutique pour quelqu’un" onClose={() => setAssiste(false)} large>
          <Onboarding assistePar={moi} onAnnuler={() => setAssiste(false)} onCree={() => setAssiste(false)} />
        </Sheet>
      )}
    </div>
  );
}

export default function EspaceView() {
  const { state, moi } = useChaine();
  const synchro = useSynchro();
  const [onglet, setOnglet] = useState<Onglet>('bord');
  const [profils, setProfils] = useState(false);

  if (!moi) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-8">
        <header className="space-y-3">
          <span className="eyebrow">Marketplace de boutiques · Saint-Louis</span>
          <h1 className="h-display text-3xl sm:text-4xl text-ink text-balance">Ouvrez votre boutique en 2 minutes</h1>
          <p className="text-base text-ink-soft leading-relaxed">Vendez vos produits agricoles ou transformés : une boutique à votre nom, un lien à partager, des commandes payées en sécurité. Vos clients viennent retirer.</p>
        </header>
        <div className="card !rounded-3xl p-5 sm:p-7"><Onboarding /></div>
      </div>
    );
  }

  const meta = ROLE_META[moi.role];
  const onglets = ONGLETS[moi.role];
  const actif = onglets.some((o) => o.key === onglet) ? onglet : onglets[0].key;
  const demos = state.profils.filter((p) => ['v-samba-diallo', 'v-awa-ndiaye', 'v-sina-diagne', 'v-moustapha-fall', 'c-mame-diarra', 'c-keur-ndar', 'a-fall', 'a-djoloff', 'adm-1'].includes(p.id) || p.id === moi.id || (p.id.startsWith('p-') && hasToken(p.id)));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
      <header className="flex items-center gap-3">
        <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${meta.tone}`}><Icon name={meta.icon} className="!text-[1.6rem]" /></span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-semibold text-ink leading-tight truncate">{estVendeur(moi.role) ? moi.nom : nomAffiche(moi)}</h1>
          <p className="text-sm text-ink-soft flex items-center gap-1.5 truncate">{meta.label} · {moi.commune}{moi.verifie && <Icon name="verified" className="!text-[1rem] text-lagoon" />}</p>
          {estVendeur(moi.role) && <div className="mt-0.5"><NoteCompacte {...noteDe(state, moi.id)} /></div>}
          <p className="text-xs text-ink-faint flex items-center gap-1.5" aria-live="polite">
            <span className={`w-2 h-2 rounded-full ${synchro === 'partage' ? 'bg-lagoon' : synchro === 'horsligne' ? 'bg-coral' : 'bg-ink/30'}`} />
            {synchro === 'partage' ? 'Synchronisé en direct' : synchro === 'horsligne' ? 'Hors ligne : vos actions partiront au retour du réseau' : synchro === 'local' ? 'Mode local (base non connectée)' : 'Connexion…'}
          </p>
        </div>
        <BoutonNotifications profilId={moi.id} />
        <button type="button" onClick={() => setProfils(true)} className="btn btn-outline !py-2 !px-4 !text-sm cursor-pointer"><Icon name="groups" className="!text-[1.1rem]" /><span className="hidden sm:inline">Changer de profil</span></button>
      </header>

      <nav aria-label="Sections de mon espace" hidden={onglets.length < 2} className="flex gap-1.5 overflow-x-auto no-scrollbar border-b border-ink/10">
        {onglets.map((o) => (
          <button key={o.key} type="button" onClick={() => setOnglet(o.key)} aria-current={actif === o.key ? 'page' : undefined} className={`min-h-11 px-4 -mb-px border-b-2 text-sm font-semibold whitespace-nowrap flex items-center gap-2 cursor-pointer transition-colors ${actif === o.key ? 'border-ocean text-ocean' : 'border-transparent text-ink-soft hover:text-ink'}`}>
            <Icon name={o.icon} className="!text-[1.15rem]" />{o.label}
          </button>
        ))}
      </nav>

      {actif === 'bord' && (estVendeur(moi.role) ? <AccueilVendeur state={state} moi={moi} aller={setOnglet} /> : <Bord state={state} moi={moi} aller={setOnglet} />)}
      {actif === 'commandes' && <CommandesPanel state={state} moi={moi} />}
      {actif === 'boutique' && <MaBoutique state={state} moi={moi} />}
      {actif === 'chiffres' && <Bord state={state} moi={moi} aller={setOnglet} chiffres />}
      {actif === 'reseau' && <Reseau state={state} moi={moi} />}

      {profils && (
        <Sheet titre="Changer de profil" onClose={() => setProfils(false)}>
          <p className="text-sm text-ink-soft mb-3">Mode démonstration : passez d’un acteur à l’autre pour suivre une commande de bout en bout.</p>
          <ul className="space-y-2">
            {demos.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => { actions.connecter(p.id); setProfils(false); setOnglet(ONGLETS[p.role][0].key); }} className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 cursor-pointer ${p.id === moi.id ? 'border-ocean bg-lagoon-soft' : 'border-ink/10 hover:border-ocean/40'}`}>
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${ROLE_META[p.role].tone}`}><Icon name={ROLE_META[p.role].icon} className="!text-[1.2rem]" /></span>
                  <span className="min-w-0 flex-1"><strong className="block text-ink truncate">{nomAffiche(p)}</strong><span className="text-xs text-ink-faint">{ROLE_META[p.role].label}</span></span>
                  {p.id === moi.id && <Icon name="check_circle" className="text-ocean" />}
                </button>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button type="button" onClick={() => { actions.deconnecter(); setProfils(false); }} className="btn btn-outline !py-2.5 !text-sm cursor-pointer">Se déconnecter</button>
            <button type="button" onClick={() => { if (window.confirm('Remettre la démo à zéro pour TOUS les appareils ?')) { void actions.reinitialiser(); setProfils(false); } }} className="btn btn-outline !py-2.5 !text-sm cursor-pointer">Réinitialiser (tous)</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
