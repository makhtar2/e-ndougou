'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/Icon';
import AjoutProduit, { PreRemplissage } from '@/components/boutique/AjoutProduit';
import { toast } from '@/components/Toaster';
import { askWALIA, WALIAAction, WALIACard, WALIAGeste, WALIAReply } from '@/lib/assistantEngine';
import { actions, useChaine } from '@/data/chaineStore';
import { boutiqueParDefaut, estVendeur } from '@/data/chaine';
import { produitType } from '@/data/catalogue';
import { langueChoisie } from '@/components/onboarding/OnboardingFlow';

/* ───────────────────────── Reconnaissance vocale ───────────────────────── */

interface SpeechRecognitionResultEvent {
  results: { [index: number]: { [index: number]: { transcript: string } } };
}
interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onresult: ((e: SpeechRecognitionResultEvent) => void) | null;
}
type SpeechCtor = new () => SpeechRecognitionInstance;

type Lang = 'wo' | 'fr';
type Etat = 'repos' | 'ecoute' | 'reflechit' | 'parle';
type Tour = { id: string; role: 'moi'; text: string } | { id: string; role: 'walia'; reply: WALIAReply };

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const fcfa = (n: number) => `${n.toLocaleString('fr-FR')} FCFA`;


const MESSAGES_MICRO: Record<string, string> = {
  'not-allowed': 'Le micro est bloqué. Autorisez-le dans les réglages du navigateur, ou écrivez.',
  'service-not-allowed': 'Le micro est bloqué. Autorisez-le dans les réglages du navigateur, ou écrivez.',
  'no-speech': 'Je n’ai rien entendu. Rapprochez-vous du téléphone et touchez le micro.',
  'audio-capture': 'Aucun micro détecté sur cet appareil.',
  network: 'La dictée a besoin du réseau. Écrivez votre demande ou réessayez.',
};

/* ───────────────────────── Cartes de réponse ───────────────────────── */

function Carte({ icon, titre, ton = 'leaf', children }: { icon: string; titre: string; ton?: 'leaf' | 'sun' | 'earth'; children: React.ReactNode }) {
  const tons = { leaf: 'bg-lagoon-soft text-ocean', sun: 'bg-coral-soft text-coral-deep', earth: 'bg-dune-soft text-dune' };
  return (
    <div className="mt-2 rounded-2xl bg-white border border-ink/10 overflow-hidden shadow-sm">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-ink/8">
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${tons[ton]}`}><Icon name={icon} className="!text-[1.1rem]" /></span>
        <h4 className="font-semibold text-ink text-sm">{titre}</h4>
      </div>
      <div className="p-3.5 text-sm">{children}</div>
    </div>
  );
}

function CarteReponse({ card }: { card: WALIACard }) {
  switch (card.kind) {
    case 'produit': {
      const p = card.data;
      return (
        <Carte icon="add_a_photo" titre="Produit à ajouter">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            <div className="col-span-2"><dt className="text-xs text-ink-faint">Produit</dt><dd className="font-semibold text-ink">{p.nom}</dd></div>
            <div><dt className="text-xs text-ink-faint">Quantité</dt><dd className="font-semibold text-ink">{p.unites} × {p.unite}</dd></div>
            <div><dt className="text-xs text-ink-faint">Prix</dt><dd className="font-display text-xl font-semibold text-ocean">{fcfa(p.prix)}</dd></div>
          </dl>
        </Carte>
      );
    }
    case 'price': {
      const p = card.data;
      const lignes = [
        { l: 'Au champ', v: p.prixChamp, c: 'bg-dune' },
        { l: 'Marché Sor', v: p.prixSor, c: 'bg-ocean' },
        { l: 'Dakar', v: p.prixDakar, c: 'bg-lagoon' },
      ];
      return (
        <Carte icon="trending_up" titre={`${p.produit} · ${p.unit}`}>
          <ul className="space-y-2.5">
            {lignes.map((r) => (
              <li key={r.l}>
                <div className="flex justify-between text-xs mb-1"><span className="text-ink-soft">{r.l}</span><strong className="text-ink">{fcfa(r.v)}</strong></div>
                <div className="h-2 rounded-full bg-foam overflow-hidden"><div className={`h-full rounded-full ${r.c}`} style={{ width: `${(r.v / p.prixDakar) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-coral-soft text-coral-deep px-3 py-2 text-xs leading-relaxed"><Icon name="info" className="!text-[1rem] shrink-0 mt-0.5" /> {p.conseil}</p>
        </Carte>
      );
    }
    case 'weather': {
      const w = card.data;
      const ic = { sun: 'wb_sunny', wind: 'speed', cloud: 'ac_unit' } as const;
      return (
        <Carte icon="wb_sunny" titre={`Météo · ${w.lieu}`} ton="sun">
          <div className="flex items-end justify-between">
            <div><span className="font-display text-4xl font-semibold text-ink">{w.temperature}°</span><p className="text-xs text-ink-soft">{w.condition}</p></div>
            <p className="text-xs text-ink-soft text-right">Vent<br /><strong className="text-ink">{w.vent}</strong></p>
          </div>
          <ul className="mt-3 grid grid-cols-5 gap-1.5 text-center">
            {w.days.map((d) => (
              <li key={d.jour} className="rounded-xl bg-foam py-2">
                <span className="block text-[11px] text-ink-faint">{d.jour}</span>
                <Icon name={ic[d.icon]} className="!text-[1.2rem] text-coral-deep my-0.5" />
                <strong className="block text-xs text-ink">{d.temp}°</strong>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-lagoon-soft text-ocean px-3 py-2 text-xs leading-relaxed"><Icon name="water_drop" className="!text-[1rem] shrink-0 mt-0.5" /> {w.conseilIrrigation}</p>
        </Carte>
      );
    }
    case 'advice':
      return (
        <Carte icon="science" titre={card.data.titre} ton="earth">
          <p className="text-ink-soft leading-relaxed">{card.data.conseil}</p>
          <p className="mt-2.5 rounded-xl bg-lagoon-soft text-ocean px-3 py-2 text-xs font-medium leading-relaxed">{card.data.actionRecommandee}</p>
        </Carte>
      );
    case 'stock':
      return (
        <Carte icon="inventory" titre="Ma boutique en ce moment">
          <ul className="space-y-2">
            {card.data.lots.map((l) => (
              <li key={l.produit} className="rounded-xl bg-foam px-3 py-2.5 flex items-center gap-3">
                <span className="min-w-0 flex-1"><strong className="block text-ink truncate">{l.produit}</strong><span className="text-xs text-ink-faint">{l.dispo} {l.unite} restants</span></span>
                <strong className="text-ocean shrink-0">{fcfa(l.prix)}</strong>
              </li>
            ))}
          </ul>
        </Carte>
      );
    case 'commandes':
      return (
        <Carte icon="shopping_bag" titre="Dernières commandes">
          <ul className="divide-y divide-ink/8 -my-1">
            {card.data.items.map((c) => (
              <li key={c.id} className="py-2.5 flex items-center gap-3">
                <span className="min-w-0 flex-1"><strong className="block text-ink truncate">{c.produit}</strong><span className="text-xs text-ink-faint">{c.ref} · {c.statut}</span></span>
                <strong className={`shrink-0 ${c.aConfirmer ? 'text-coral-deep' : 'text-ocean'}`}>{fcfa(c.total)}</strong>
              </li>
            ))}
          </ul>
        </Carte>
      );
    case 'boutique':
      return (
        <Carte icon="storefront" titre={card.data.nom}>
          <p className="text-ink-soft">{card.data.produits} produit{card.data.produits > 1 ? 's' : ''} en vente · <span className="text-ocean font-semibold">/b/{card.data.slug}</span></p>
        </Carte>
      );
  }
}

/* ───────────────────────── Composant ───────────────────────── */

export default function WaloVoiceAssistant() {
  const { state, moi } = useChaine();
  const [ouvert, setOuvert] = useState(false);
  const [ajout, setAjout] = useState<PreRemplissage | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [saisie, setSaisie] = useState('');
  const [clavier, setClavier] = useState(false);
  const [lang, setLang] = useState<Lang>(() => (typeof window === 'undefined' ? 'wo' : langueChoisie()));
  const [etat, setEtat] = useState<Etat>('repos');
  const [direct, setDirect] = useState('');
  const [voixOn] = useState(true);
    const [note, setNote] = useState('');

  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const dernierTexte = useRef('');
  const finRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cloudRef = useRef<'inconnu' | 'oui' | 'non'>('inconnu');
  const parleId = useRef(0);
  const langRef = useRef<Lang>(lang);
  const voixRef = useRef(voixOn);
  const ctxRef = useRef({ state, moi });
  useEffect(() => {
    langRef.current = lang;
    voixRef.current = voixOn;
    ctxRef.current = { state, moi };
  }, [lang, voixOn, state, moi]);

  /* ─── Voix de WALIA ─── */
  const taire = useCallback(() => {
    parleId.current++;
    audioRef.current?.pause();
    audioRef.current = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setEtat((e) => (e === 'parle' ? 'repos' : e));
  }, []);

  /** Choisit la voix française la plus naturelle du téléphone ou de l'ordinateur (voix « neurales » en premier). */
  const meilleureVoix = useCallback((): SpeechSynthesisVoice | null => {
    const voix = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('fr'));
    if (voix.length === 0) return null;
    const score = (v: SpeechSynthesisVoice) =>
      (/natural|neural|online/i.test(v.name) ? 10 : 0) +
      (/premium|enhanced|siri|amélioré/i.test(v.name) ? 8 : 0) +
      (/google/i.test(v.name) ? 5 : 0) +
      (/denise|henri|vivienne|remy|audrey|amélie|thomas|marie/i.test(v.name) ? 2 : 0) +
      (v.lang.toLowerCase().replace('_', '-') === 'fr-fr' ? 1 : 0) -
      (/compact|espeak|robot/i.test(v.name) ? 6 : 0) -
      (v.localService && !/premium|enhanced|siri|natural/i.test(v.name) ? 1 : 0);
    return [...voix].sort((x, y) => score(y) - score(x))[0];
  }, []);

  const lire = useCallback(
    async (texte: string) => {
      if (!voixRef.current) return;
      const id = ++parleId.current;
      const fini = () => parleId.current === id && setEtat((e) => (e === 'parle' ? 'repos' : e));
      setEtat('parle');
      if (cloudRef.current !== 'non') {
        try {
          const res = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: texte }) });
          if (res.ok) {
            cloudRef.current = 'oui';
            const url = URL.createObjectURL(await res.blob());
            if (parleId.current !== id) return;
            const audio = new Audio(url);
            audioRef.current = audio;
            audio.onended = fini;
            await audio.play();
            return;
          }
          cloudRef.current = 'non';
        } catch {
          cloudRef.current = 'non';
        }
      }
      if (parleId.current !== id) return;
      if (!('speechSynthesis' in window)) return fini();
      window.speechSynthesis.cancel();
      const voix = meilleureVoix();
      const parts = texte.match(/[^.!?…]+[.!?…]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [texte];
      parts.forEach((part, i) => {
        const u = new SpeechSynthesisUtterance(part);
        u.lang = 'fr-FR';
        if (voix) u.voice = voix;
        // Un peu plus lent et des pauses entre les phrases : plus proche d'une personne qui parle
        u.rate = 0.96;
        u.pitch = /\?$/.test(part) ? 1.1 : /!$/.test(part) ? 1.06 : 1;
        if (i === parts.length - 1) {
          u.onend = fini;
          u.onerror = fini;
        }
        window.speechSynthesis.speak(u);
      });
    },
    [meilleureVoix]
  );

  /* ─── Demander : l'IA d'abord, le moteur local si elle n'est pas disponible ─── */
  const historique = useRef<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const iaRef = useRef<'inconnu' | 'oui' | 'non'>('inconnu');

  const questionnerIA = useCallback(async (q: string): Promise<WALIAReply | null> => {
    if (iaRef.current === 'non') return null;
    const { state: st, moi: m } = ctxRef.current;
    const vend = Boolean(m && estVendeur(m.role));
    const contexte = {
      connecte: Boolean(m),
      vendeur: vend,
      prenom: m?.nom.split(' ')[0],
      boutique: vend && m ? (m.boutique ?? boutiqueParDefaut(m)).nom : undefined,
      produits: vend && m ? st.lots.filter((l) => l.vendeurId === m.id && l.disponiblesUnites > 0).slice(0, 8).map((l) => ({ nom: l.produit, dispo: l.disponiblesUnites, unite: l.unite, prix: l.prixUnite })) : [],
      commandesEnAttente: vend && m ? st.commandes.filter((c) => c.vendeurId === m.id && c.statut === 'DEMANDEE').slice(0, 5).map((c) => ({ cmdId: c.id, ref: c.ref, produit: st.lots.find((l) => l.id === c.lotId)?.produit, unites: c.unites, total: c.sousTotal })) : [],
    };
    try {
      const res = await fetch('/api/walia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, lang: langRef.current, historique: historique.current, contexte }) });
      if (res.status === 501) {
        iaRef.current = 'non';
        return null;
      }
      if (!res.ok) return null;
      iaRef.current = 'oui';
      const d = (await res.json()) as { texte: string; parle: string; geste: WALIAGeste | { type: 'ouvrir' } | null };
      const geste = d.geste;
      const actionsIA: WALIAAction[] = [];
      let card: WALIACard | undefined;
      if (geste?.type === 'ajout') {
        const p = produitType(geste.cle ?? 'autre');
        const u = geste.unites ?? p.quantites[1];
        const prix = geste.prix ?? p.prix;
        card = { kind: 'produit', data: { cle: p.cle, nom: p.nom, unites: u, unite: p.unite, prix } };
        actionsIA.push({ label: langRef.current === 'wo' ? 'Xool te nangu' : 'Vérifier et ajouter', geste: { type: 'ajout', cle: p.cle, unites: u, prix } });
      } else if (geste?.type === 'confirmer') actionsIA.push({ label: langRef.current === 'wo' ? 'Waaw, nangu' : 'Oui, confirmer', geste });
      else if (geste?.type === 'partager') actionsIA.push({ label: langRef.current === 'wo' ? 'Yónnee ko' : 'Envoyer par WhatsApp', geste });
      else if (geste?.type === 'ouvrir') actionsIA.push({ label: langRef.current === 'wo' ? 'Ubbi sama butik' : 'Ouvrir ma boutique', href: '/vendre' });
      historique.current = [...historique.current, { role: 'user' as const, content: q }, { role: 'assistant' as const, content: d.texte }].slice(-8);
      return { intent: 'AIDE', lang: langRef.current, text: d.texte, speak: d.parle, card, actions: actionsIA.length ? actionsIA : undefined };
    } catch {
      return null;
    }
  }, []);

  const demander = useCallback(
    async (texte: string) => {
      const q = texte.trim();
      if (!q) return;
      setSaisie('');
      setDirect('');
      setEtat('reflechit');
      setTours((t) => [...t, { id: uid(), role: 'moi', text: q }]);
      const reply = (await questionnerIA(q)) ?? askWALIA(q, langRef.current, ctxRef.current);
      setTours((t) => [...t, { id: uid(), role: 'walia', reply }]);
      setEtat('repos');
      void lire(reply.speak);
    },
    [lire, questionnerIA]
  );

  /* ─── Écoute ─── */
  const ecouter = useCallback(() => {
    taire();
    const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    dernierTexte.current = '';
    setDirect('');
    setNote('');
    if (!Ctor) {
      setClavier(true);
      setNote('La dictée n’existe pas sur ce navigateur (essayez Chrome). Écrivez votre demande, WALIA vous répond à voix haute.');
      return;
    }
    const lancer = (langue: string, repli: boolean) => {
      const rec = new Ctor();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = langue;
      rec.onresult = (e) => {
        const texte = e.results[0][0].transcript;
        dernierTexte.current = texte;
        setDirect(texte);
      };
      rec.onerror = (e) => {
        // Les navigateurs ne reconnaissent pas le wolof : on retombe sur le français plutôt que d'échouer en silence
        if (e.error === 'language-not-supported' && !repli) {
          setNote('Le wolof n’est pas reconnu à la voix par ce navigateur : je vous écoute en français. Vous pouvez aussi écrire en wolof.');
          lancer('fr-FR', true);
          return;
        }
        setEtat('repos');
        if (e.error !== 'aborted') setNote(MESSAGES_MICRO[e.error] ?? 'Le micro ne répond pas. Vous pouvez écrire votre demande.');
      };
      rec.onend = () => {
        const dit = dernierTexte.current.trim();
        if (dit) demander(dit);
        else setEtat((x) => (x === 'ecoute' ? 'repos' : x));
      };
      recRef.current = rec;
      try {
        rec.start();
        setEtat('ecoute');
      } catch {
        setEtat('repos');
      }
    };
    lancer(langRef.current === 'wo' ? 'wo-SN' : 'fr-FR', false);
  }, [demander, taire]);

  const finEcoute = () => recRef.current?.stop();

  const fermer = useCallback(() => {
    taire();
    recRef.current?.abort();
    setEtat('repos');
    setOuvert(false);
  }, [taire]);

  /* Ouverture globale : le dock, les tuiles et les boutons « WALIA » lancent l'écoute tout de suite */
  useEffect(() => {
    const ouvrir = () => {
      setOuvert(true);
      setClavier(false);
      window.setTimeout(ecouter, 120);
    };
    window.addEventListener('open-walo-voice', ouvrir);
    return () => window.removeEventListener('open-walo-voice', ouvrir);
  }, [ecouter]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    // Les voix arrivent parfois après le chargement de la page : on les réclame tout de suite
    window.speechSynthesis.getVoices();
    const charger = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', charger);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', charger);
  }, []);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [tours, etat]);

  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [ouvert, fermer]);

  /* ─── Gestes proposés par WALIA ─── */
  const faire = (g: WALIAGeste) => {
    if (g.type === 'ajout') {
      fermer();
      setAjout({ cle: g.cle, unites: g.unites, prix: g.prix });
      return;
    }
    if (g.type === 'confirmer') {
      const r = actions.confirmer(g.cmdId);
      if (r.ok) {
        toast('Commande confirmée');
        const texte = langRef.current === 'wo' ? 'Baax na ! Ndigal bi nangu nañu ko.' : 'C’est fait, la commande est confirmée.';
        setTours((t) => [...t, { id: uid(), role: 'walia', reply: { intent: 'CONFIRMER', lang: langRef.current, text: texte, speak: texte } }]);
        void lire(texte);
      } else toast(r.erreur ?? 'Action impossible.', 'err');
      return;
    }
    if (g.type === 'partager' && moi) {
      const b = moi.boutique ?? boutiqueParDefaut(moi);
      const lien = new URL(`/b/${b.slug}`, window.location.origin).toString();
      window.open(`https://wa.me/?text=${encodeURIComponent(`${b.nom} est sur E-Ndougou. Commandez directement ici : ${lien}`)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const action = (a: WALIAAction) => {
    if (a.geste) return faire(a.geste);
    if (a.prompt) return demander(a.prompt);
  };

  const dernier = [...tours].reverse().find((t): t is Extract<Tour, { role: 'walia' }> => t.role === 'walia');
  const derniereQuestion = [...tours].reverse().find((t) => t.role === 'moi');

  const etiquette: Record<Etat, string> = {
    repos: '',
    ecoute: lang === 'wo' ? 'Dégg naa la… walia' : 'Je vous écoute…',
    reflechit: lang === 'wo' ? 'Maa ngi xalaat…' : 'Je réfléchis…',
    parle: lang === 'wo' ? 'WALIA di wax…' : 'WALIA parle…',
  };

  return (
    <>
      {ajout && moi && <AjoutProduit moi={moi} initial={ajout} onClose={() => setAjout(null)} />}
      {ouvert && (
        <div
          role="dialog"
          aria-label="WALIA"
          className="fixed z-[60] inset-x-3 bottom-[calc(var(--dock-h)+0.25rem)] md:inset-x-auto md:right-5 md:bottom-5 md:w-[24rem] lg:bottom-5 animate-scaleUp"
        >
          <div className="rounded-3xl bg-white border border-ink/10 shadow-[0_18px_50px_-12px_rgba(7,46,64,0.45)] p-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className={`relative w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${etat === 'ecoute' ? 'bg-ocean text-white' : 'bg-coral text-[#3a1405]'}`}>
                {etat === 'ecoute' && <span className="absolute inset-0 rounded-full bg-ocean/40 animate-ping" aria-hidden="true" />}
                <Icon name={etat === 'parle' ? 'volume_up' : 'mic'} className="relative !text-[1.4rem]" />
              </span>
              <p role="status" className="flex-1 min-w-0 text-sm font-semibold text-ink leading-snug">
                {etat === 'ecoute' && direct ? direct : etat !== 'repos' ? etiquette[etat] : derniereQuestion?.role === 'moi' ? `« ${derniereQuestion.text} »` : lang === 'wo' ? 'Wax ma lu ngay bëgg' : 'Dites ce que vous voulez faire'}
              </p>
              <button type="button" onClick={() => { setLang(lang === 'wo' ? 'fr' : 'wo'); }} aria-label="Changer de langue" className="min-h-9 px-2.5 rounded-full bg-foam text-xs font-bold text-ink-soft cursor-pointer">{lang === 'wo' ? 'WO' : 'FR'}</button>
              <button type="button" onClick={fermer} aria-label="Fermer" className="w-9 h-9 rounded-full hover:bg-foam flex items-center justify-center text-ink-soft cursor-pointer"><Icon name="close" className="!text-[1.3rem]" /></button>
            </div>

            {dernier && etat !== 'ecoute' && (
              <div className="space-y-2.5 max-h-[45dvh] overflow-y-auto">
                <p className="rounded-2xl bg-lagoon-soft text-ink px-4 py-3 leading-snug">{dernier.reply.text}</p>
                {dernier.reply.card && <CarteReponse card={dernier.reply.card} />}
                {dernier.reply.actions && dernier.reply.actions.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {dernier.reply.actions.map((a) =>
                      a.href ? (
                        <Link key={a.label} href={a.href} onClick={fermer} className="min-h-11 px-4 rounded-full bg-ocean text-white text-sm font-semibold flex items-center">{a.label}</Link>
                      ) : (
                        <button key={a.label} type="button" onClick={() => action(a)} className={`min-h-11 px-4 rounded-full text-sm font-semibold cursor-pointer ${a.geste ? 'bg-ocean text-white' : 'bg-white border border-ocean/30 text-ocean'}`}>{a.label}</button>
                      )
                    )}
                  </div>
                )}
              </div>
            )}

            {note && <p role="status" className="rounded-xl bg-coral-soft text-coral-deep text-sm px-3 py-2">{note}</p>}

            {clavier ? (
              <form onSubmit={(e) => { e.preventDefault(); void demander(saisie); }} className="flex items-center gap-2">
                <input value={saisie} onChange={(e) => setSaisie(e.target.value)} placeholder={lang === 'wo' ? 'Bind fi…' : 'Écrivez ici…'} aria-label="Votre message à WALIA" enterKeyHint="send" autoFocus className="flex-1 min-w-0 h-12 rounded-full bg-foam border border-ink/10 px-4 text-base outline-none focus:border-ocean" />
                <button type="submit" disabled={!saisie.trim()} aria-label="Envoyer" className="w-12 h-12 rounded-full bg-ocean text-white flex items-center justify-center cursor-pointer disabled:opacity-40"><Icon name="send" className="!text-[1.2rem]" /></button>
              </form>
            ) : (
              <div className="flex gap-2">
                <button type="button" onClick={() => (etat === 'ecoute' ? finEcoute() : etat === 'parle' ? taire() : ecouter())} className="flex-1 min-h-12 rounded-full bg-coral text-[#3a1405] font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]">
                  <Icon name={etat === 'ecoute' ? 'check' : etat === 'parle' ? 'stop' : 'mic'} className="!text-[1.4rem]" />
                  {etat === 'ecoute' ? (lang === 'wo' ? 'Wàcc' : 'Terminer') : etat === 'parle' ? (lang === 'wo' ? 'Taxaw' : 'Couper') : lang === 'wo' ? 'WALIA' : 'Parler'}
                </button>
                <button type="button" onClick={() => { taire(); recRef.current?.abort(); setClavier(true); }} aria-label="Écrire" className="w-12 h-12 rounded-full border border-ink/15 text-ink-soft flex items-center justify-center cursor-pointer"><Icon name="keyboard" className="!text-[1.3rem]" /></button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
