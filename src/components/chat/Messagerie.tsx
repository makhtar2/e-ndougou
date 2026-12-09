'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import Icon from '@/components/Icon';
import Onboarding from '@/components/chaine/Onboarding';
import CommanderSheet from '@/components/chaine/CommanderSheet';
import { COULEURS_BOUTIQUE, Profil, estVendeur, fcfa, nomAffiche, profilDe, degrade } from '@/data/chaine';
import { useChaine } from '@/data/chaineStore';
import { ConvResume, ErreurMessagerie, LotMsg, Msg, envoyerMsg, listerConversations, lireFil, marquerLu } from '@/data/messagerie';

/* ───────────────────────── Aides d'affichage ───────────────────────── */

const heure = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

function jourLabel(iso: string) {
  const d = new Date(iso);
  const auj = new Date();
  const hier = new Date();
  hier.setDate(auj.getDate() - 1);
  if (d.toDateString() === auj.toDateString()) return 'Aujourd’hui';
  if (d.toDateString() === hier.toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

function horodatageListe(iso: string) {
  const d = new Date(iso);
  const auj = new Date();
  if (d.toDateString() === auj.toDateString()) return heure(iso);
  const hier = new Date();
  hier.setDate(auj.getDate() - 1);
  if (d.toDateString() === hier.toDateString()) return 'Hier';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

const uid = () => `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

function Avatar({ p, taille = 'md' }: { p?: Profil; taille?: 'md' | 'lg' }) {
  const t = taille === 'lg' ? 'w-12 h-12 text-lg' : 'w-12 h-12';
  if (p?.boutique) {
    return (
      <span className={`${t} rounded-full text-white flex items-center justify-center shrink-0`} style={{ background: degrade(COULEURS_BOUTIQUE[p.boutique.couleur].hex) }} aria-hidden="true">
        <Icon name={p.boutique.embleme} className="!text-[1.4rem]" />
      </span>
    );
  }
  const initiales = (p?.nom ?? '?').split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  return <span className={`${t} rounded-full bg-abyss text-white font-bold flex items-center justify-center shrink-0`} aria-hidden="true">{initiales}</span>;
}

/** Coches façon messagerie : une pour envoyé, deux pour reçu, deux vertes pour lu. */
function Coches({ etat }: { etat: 'attente' | 'envoye' | 'lu' | 'echec' }) {
  if (etat === 'attente') return <Icon name="schedule" className="!text-[0.85rem] opacity-70" />;
  if (etat === 'echec') return <Icon name="error" className="!text-[0.95rem] text-rose-300" />;
  return <Icon name="done_all" className={`!text-[1rem] ${etat === 'lu' ? 'text-coral' : 'opacity-60'}`} />;
}

/* ───────────────────────── Fil de discussion ───────────────────────── */

interface Local extends Msg {
  etat?: 'attente' | 'echec';
  essais?: number;
}

const REPONSES_ACHETEUR = ['Est-ce toujours disponible ?', 'Quel est votre meilleur prix ?', 'Où puis-je retirer ?'];
const REPONSES_VENDEUR = ['Oui, c’est disponible.', 'Vous pouvez venir retirer demain.', 'Merci pour votre confiance !'];

function Fil({ moi, autre, lotInitial, onRetour }: { moi: Profil; autre: Profil | undefined; lotInitial: LotMsg | null; onRetour: () => void }) {
  const [messages, setMessages] = useState<Local[]>([]);
  const [chargement, setChargement] = useState(true);
  const [texte, setTexte] = useState('');
  const [lot, setLot] = useState<LotMsg | null>(lotInitial);
  const [reseau, setReseau] = useState(true);
  const [commande, setCommande] = useState<string | null>(null);
  const fin = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLTextAreaElement>(null);
  const autreId = autre?.id ?? '';
  const derniereDate = useRef<string | undefined>(undefined);
  const livrerRef = useRef<(m: Local) => void>(() => {});

  const fusion = useCallback((recus: Msg[]) => {
    setMessages((cur) => {
      const parId = new Map(cur.map((m) => [m.id, m]));
      for (const r of recus) parId.set(r.id, r);
      return [...parId.values()].sort((a, b) => a.date.localeCompare(b.date));
    });
    const plus = recus.map((m) => m.date).sort().at(-1);
    if (plus && (!derniereDate.current || plus > derniereDate.current)) derniereDate.current = plus;
  }, []);

  // Chargement puis relevé régulier : les messages de l'autre personne arrivent sans rien toucher
  useEffect(() => {
    if (!autreId) return;
    let actif = true;
    const releve = async () => {
      try {
        const recus = await lireFil(moi.id, autreId, derniereDate.current);
        if (!actif) return;
        setReseau(true);
        if (recus.length) fusion(recus);
        if (recus.some((m) => m.a === moi.id && !m.lu)) void marquerLu(moi.id, autreId);
      } catch (e) {
        if (actif && e instanceof ErreurMessagerie && e.code === 'horsligne') setReseau(false);
      } finally {
        if (actif) setChargement(false);
      }
    };
    void releve();
    const t = window.setInterval(releve, 2500);
    return () => {
      actif = false;
      window.clearInterval(t);
    };
  }, [moi.id, autreId, fusion]);

  // Toujours en bas quand un message arrive
  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, chargement]);

  const livrer = useCallback(
    async (m: Local) => {
      try {
        const ok = await envoyerMsg(moi.id, m.a, m.texte, m.lot, m.id);
        setMessages((cur) => cur.map((x) => (x.id === m.id ? { ...ok } : x)));
        setReseau(true);
      } catch (e) {
        const code = e instanceof ErreurMessagerie ? e.code : 'refuse';
        // Le vendeur vient d'être enregistré : on réessaie quelques secondes
        if (code === 'inconnu' && (m.essais ?? 0) < 6) {
          setMessages((cur) => cur.map((x) => (x.id === m.id ? { ...x, essais: (x.essais ?? 0) + 1 } : x)));
          window.setTimeout(() => livrerRef.current({ ...m, essais: (m.essais ?? 0) + 1 }), 1500);
          return;
        }
        if (code === 'horsligne') setReseau(false);
        setMessages((cur) => cur.map((x) => (x.id === m.id ? { ...x, etat: 'echec' } : x)));
      }
    },
    [moi.id]
  );

  useEffect(() => {
    livrerRef.current = (m) => void livrer(m);
  }, [livrer]);

  const envoyer = (contenu: string) => {
    const t = contenu.trim();
    if (!t || !autreId) return;
    const m: Local = { id: uid(), de: moi.id, a: autreId, texte: t, lot, date: new Date().toISOString(), lu: false, etat: 'attente' };
    setMessages((cur) => [...cur, m]);
    setTexte('');
    setLot(null);
    if (champ.current) champ.current.style.height = 'auto';
    void livrer(m);
  };

  const reessayer = (m: Local) => {
    setMessages((cur) => cur.map((x) => (x.id === m.id ? { ...x, etat: 'attente', essais: 0 } : x)));
    void livrer(m);
  };

  const survol = (e: React.FormEvent) => {
    e.preventDefault();
    envoyer(texte);
  };

  const toucheClavier = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Entrée envoie sur ordinateur ; sur téléphone elle fait un retour à la ligne
    if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(pointer: fine)').matches) {
      e.preventDefault();
      envoyer(texte);
    }
  };

  const grandir = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTexte(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
  };

  // Regroupe par jour
  const groupes = useMemo(() => {
    const g: { jour: string; items: Local[] }[] = [];
    for (const m of messages) {
      const j = jourLabel(m.date);
      if (g.at(-1)?.jour === j) g.at(-1)?.items.push(m);
      else g.push({ jour: j, items: [m] });
    }
    return g;
  }, [messages]);

  const tel = autre?.telephone.replace(/\D/g, '');
  const rapides = estVendeur(moi.role) ? REPONSES_VENDEUR : REPONSES_ACHETEUR;
  const nom = autre ? (autre.boutique?.nom ?? nomAffiche(autre)) : 'Contact';
  const dejaEchange = messages.length > 0;

  return (
    <section className="flex flex-col h-full min-h-0 bg-[#efeae2]" aria-label={`Discussion avec ${nom}`}>
      <header className="flex items-center gap-2 px-2 sm:px-4 py-2.5 bg-abyss text-white pt-[max(0.625rem,env(safe-area-inset-top))] shrink-0">
        <button type="button" onClick={onRetour} aria-label="Retour aux discussions" className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center cursor-pointer lg:hidden">
          <Icon name="arrow_back" className="!text-[1.5rem]" />
        </button>
        <Avatar p={autre} />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold leading-tight truncate">{nom}</h2>
          <p className="text-xs text-white/75 truncate">{autre ? `${autre.commune}${autre.boutique ? ' · boutique' : ''}` : ''}</p>
        </div>
        {autre?.boutique && (
          <Link href={`/b/${autre.boutique.slug}`} aria-label="Voir la boutique" className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center"><Icon name="storefront" className="!text-[1.4rem]" /></Link>
        )}
        {tel && (
          <a href={`tel:${tel}`} aria-label="Appeler" className="w-11 h-11 rounded-full hover:bg-white/10 flex items-center justify-center"><Icon name="phone" className="!text-[1.4rem]" /></a>
        )}
      </header>

      {!reseau && <p role="status" className="bg-coral-soft text-coral-deep text-sm text-center py-1.5 shrink-0">Pas de réseau : vos messages partiront dès qu’il revient.</p>}

      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-3 space-y-1" role="log" aria-live="polite" aria-label="Messages">
        {chargement && <p className="text-center text-sm text-ink-faint py-6">Chargement…</p>}
        {!chargement && !dejaEchange && (
          <div className="mx-auto max-w-xs text-center rounded-2xl bg-white/80 p-5 mt-6 space-y-1.5">
            <Icon name="chat" className="!text-[2rem] text-ocean" />
            <p className="font-semibold text-ink">Commencez la discussion</p>
            <p className="text-sm text-ink-soft">Posez votre question à {nom}. Il répond ici, et vous prévient sur votre téléphone.</p>
          </div>
        )}
        {groupes.map((g) => (
          <div key={g.jour} className="space-y-1">
            <p className="sticky top-1 z-10 w-fit mx-auto my-2 rounded-full bg-white/90 shadow-sm px-3 py-1 text-xs font-semibold text-ink-soft capitalize">{g.jour}</p>
            {g.items.map((m, i) => {
              const moiQuiEnvoie = m.de === moi.id;
              const precedent = g.items[i - 1];
              const suite = precedent?.de === m.de;
              const etat: 'attente' | 'envoye' | 'lu' | 'echec' = m.etat ?? (m.lu ? 'lu' : 'envoye');
              return (
                <div key={m.id} className={`flex ${moiQuiEnvoie ? 'justify-end' : 'justify-start'} ${suite ? '' : 'pt-1.5'}`}>
                  <div className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-3 py-2 shadow-sm ${moiQuiEnvoie ? 'bg-ocean text-white rounded-br-md' : 'bg-white text-ink rounded-bl-md'}`}>
                    {m.lot && (
                      <div className={`mb-1.5 rounded-xl overflow-hidden ${moiQuiEnvoie ? 'bg-white/15' : 'bg-foam'}`}>
                        <div className="flex gap-2.5 p-2">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-lagoon-soft shrink-0">
                            {m.lot.image ? <Image src={m.lot.image} alt="" fill sizes="48px" className="object-cover" unoptimized={m.lot.image.startsWith('/')} /> : <Icon name="spa" className="absolute inset-0 m-auto !text-[1.4rem] text-ocean" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-snug line-clamp-2">{m.lot.titre}</p>
                            <p className={`text-xs ${moiQuiEnvoie ? 'text-white/80' : 'text-ocean font-semibold'}`}>{fcfa(m.lot.prix)} / {m.lot.unite}</p>
                          </div>
                        </div>
                        {!moiQuiEnvoie && !estVendeur(moi.role) && moi.role !== 'ADMIN' && (
                          <button type="button" onClick={() => setCommande(m.lot?.id ?? null)} className="w-full min-h-10 border-t border-ink/10 text-sm font-semibold text-ocean cursor-pointer hover:bg-lagoon-soft">Commander</button>
                        )}
                        {moiQuiEnvoie && !estVendeur(moi.role) && (
                          <button type="button" onClick={() => setCommande(m.lot?.id ?? null)} className="w-full min-h-10 border-t border-white/20 text-sm font-semibold cursor-pointer hover:bg-white/10">Commander</button>
                        )}
                      </div>
                    )}
                    <p className="whitespace-pre-wrap break-words leading-snug">{m.texte}</p>
                    <p className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${moiQuiEnvoie ? 'text-white/70' : 'text-ink-faint'}`}>
                      {heure(m.date)}
                      {moiQuiEnvoie && <Coches etat={etat} />}
                    </p>
                    {m.etat === 'echec' && (
                      <button type="button" onClick={() => reessayer(m)} className="mt-1 text-xs font-semibold underline cursor-pointer">Non envoyé · Réessayer</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={fin} />
      </div>

      <div className="shrink-0 bg-foam border-t border-ink/10 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {lot && (
          <div className="mx-3 mt-2 flex items-center gap-2.5 rounded-xl bg-white border border-ink/10 p-2">
            <Icon name="shopping_bag" className="!text-[1.3rem] text-ocean" />
            <p className="min-w-0 flex-1 text-sm"><span className="text-ink-faint">Au sujet de </span><strong className="text-ink">{lot.titre}</strong></p>
            <button type="button" onClick={() => setLot(null)} aria-label="Retirer le produit" className="w-9 h-9 rounded-full hover:bg-foam flex items-center justify-center text-ink-soft cursor-pointer"><Icon name="close" className="!text-[1.2rem]" /></button>
          </div>
        )}
        {!texte && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-3 pt-2">
            {rapides.map((r) => (
              <button key={r} type="button" onClick={() => envoyer(r)} className="shrink-0 min-h-9 px-3.5 rounded-full bg-white border border-ocean/25 text-sm font-medium text-ocean cursor-pointer hover:bg-lagoon-soft">{r}</button>
            ))}
          </div>
        )}
        <form onSubmit={survol} className="flex items-end gap-2 px-3 pt-2">
          <textarea
            ref={champ}
            value={texte}
            onChange={grandir}
            onKeyDown={toucheClavier}
            rows={1}
            placeholder="Écrire un message"
            aria-label="Votre message"
            maxLength={1000}
            className="flex-1 min-w-0 resize-none rounded-3xl bg-white border border-ink/10 px-4 py-3 text-base text-ink placeholder:text-ink-faint outline-none focus:border-ocean max-h-32"
          />
          <button type="submit" disabled={!texte.trim()} aria-label="Envoyer" className="w-12 h-12 rounded-full bg-ocean text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 active:scale-95 transition-transform">
            <Icon name="send" className="!text-[1.3rem]" />
          </button>
        </form>
      </div>

      {commande && <CommanderSheet lotId={commande} onClose={() => setCommande(null)} />}
    </section>
  );
}

/* ───────────────────────── Liste des discussions ───────────────────────── */

function Liste({ moi, actuelle, onChoisir }: { moi: Profil; actuelle: string | null; onChoisir: (id: string) => void }) {
  const { state } = useChaine();
  const [convs, setConvs] = useState<ConvResume[] | null>(null);
  const [filtre, setFiltre] = useState<'toutes' | 'nonlues'>('toutes');
  const [q, setQ] = useState('');

  useEffect(() => {
    let actif = true;
    const maj = async () => {
      try {
        const r = await listerConversations(moi.id);
        if (actif) setConvs(r);
      } catch {
        if (actif) setConvs((c) => c ?? []);
      }
    };
    void maj();
    const t = window.setInterval(maj, 5000);
    window.addEventListener('walo-messages-maj', maj);
    return () => {
      actif = false;
      window.clearInterval(t);
      window.removeEventListener('walo-messages-maj', maj);
    };
  }, [moi.id]);

  const visibles = (convs ?? []).filter((c) => {
    if (filtre === 'nonlues' && c.nonLus === 0) return false;
    if (q.trim()) {
      const p = profilDe(state, c.autre);
      return `${p?.boutique?.nom ?? ''} ${p?.nom ?? ''}`.toLowerCase().includes(q.trim().toLowerCase());
    }
    return true;
  });

  return (
    <section className="flex flex-col h-full min-h-0 bg-white" aria-label="Discussions">
      <header className="bg-abyss text-white px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 space-y-3 shrink-0">
        <h1 className="font-display text-2xl font-semibold">Messages</h1>
        <label className="relative block">
          <span className="sr-only">Rechercher une discussion</span>
          <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint !text-[1.2rem]" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" className="w-full min-h-11 rounded-full bg-white text-ink pl-11 pr-4 text-base outline-none" />
        </label>
      </header>
      <div className="flex gap-2 px-3 py-2.5 border-b border-ink/8 shrink-0">
        {([['toutes', 'Toutes'], ['nonlues', 'Non lues']] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={filtre === k} onClick={() => setFiltre(k)} className={`min-h-9 px-4 rounded-full text-sm font-semibold cursor-pointer ${filtre === k ? 'bg-lagoon-soft text-ocean' : 'bg-foam text-ink-soft'}`}>{l}</button>
        ))}
      </div>
      <ul className="flex-1 min-h-0 overflow-y-auto divide-y divide-ink/8">
        {convs === null && <li className="p-6 text-center text-sm text-ink-faint">Chargement…</li>}
        {convs !== null && visibles.length === 0 && (
          <li className="p-8 text-center space-y-2">
            <span className="w-14 h-14 mx-auto rounded-full bg-lagoon-soft text-ocean flex items-center justify-center"><Icon name="chat" className="!text-[1.6rem]" /></span>
            <p className="font-semibold text-ink">{filtre === 'nonlues' ? 'Rien de nouveau' : 'Aucune discussion'}</p>
            <p className="text-sm text-ink-soft">{filtre === 'nonlues' ? 'Vous avez tout lu.' : 'Ouvrez un produit sur le marché et touchez « Discuter » pour écrire à un vendeur.'}</p>
            {filtre === 'toutes' && <Link href="/marche" className="btn btn-primary !py-2.5 !text-sm mt-2">Voir le marché</Link>}
          </li>
        )}
        {visibles.map((c) => {
          const p = profilDe(state, c.autre);
          const moiDernier = c.dernier.de === moi.id;
          return (
            <li key={c.autre}>
              <button type="button" onClick={() => onChoisir(c.autre)} className={`w-full text-left px-3 py-3 flex gap-3 items-center cursor-pointer hover:bg-foam ${actuelle === c.autre ? 'bg-lagoon-soft' : ''}`}>
                <Avatar p={p} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <strong className="text-ink truncate">{p ? (p.boutique?.nom ?? nomAffiche(p)) : 'Contact'}</strong>
                    <span className={`text-xs shrink-0 ${c.nonLus ? 'text-ocean font-bold' : 'text-ink-faint'}`}>{horodatageListe(c.dernier.date)}</span>
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className={`text-sm truncate flex items-center gap-1 ${c.nonLus ? 'text-ink font-medium' : 'text-ink-soft'}`}>
                      {moiDernier && <Coches etat={c.dernier.lu ? 'lu' : 'envoye'} />}
                      {c.dernier.lot && !c.dernier.texte ? 'Produit' : c.dernier.texte}
                    </span>
                    {c.nonLus > 0 && <span className="min-w-6 h-6 px-1.5 rounded-full bg-ocean text-white text-xs font-bold flex items-center justify-center shrink-0">{c.nonLus}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────────────────── Page ───────────────────────── */

export default function Messagerie() {
  const { state, moi } = useChaine();
  const params = useSearchParams();
  const [ouverte, setOuverte] = useState<string | null>(params.get('avec'));
  const lotParam = params.get('lot');

  const lotInitial = useMemo<LotMsg | null>(() => {
    const l = lotParam ? state.lots.find((x) => x.id === lotParam) : undefined;
    return l ? { id: l.id, titre: l.titre, prix: l.prixUnite, unite: l.unite, image: l.image } : null;
  }, [lotParam, state.lots]);

  if (!moi) {
    return (
      <div className="max-w-xl mx-auto px-4 py-8 space-y-5">
        <header className="space-y-2">
          <h1 className="h-display text-3xl text-ink">Messages</h1>
          <p className="text-ink-soft">Créez votre compte (30 secondes) pour discuter avec les vendeurs et suivre vos commandes.</p>
        </header>
        <div className="card !rounded-3xl p-5"><Onboarding roleInitial="ACHETEUR" /></div>
      </div>
    );
  }

  const autre = ouverte ? profilDe(state, ouverte) : undefined;
  const seul = ouverte === moi.id;

  return (
    <div className="lg:max-w-6xl lg:mx-auto lg:px-8 lg:py-6">
      <div className="lg:grid lg:grid-cols-[22rem_1fr] lg:h-[calc(100dvh-8rem)] lg:rounded-3xl lg:overflow-hidden lg:border lg:border-ink/10 lg:shadow-sm bg-white">
        {/* Liste : plein écran sur téléphone, colonne de gauche sur ordinateur */}
        <div className={`${ouverte ? 'hidden lg:block' : 'block'} h-[calc(100dvh-var(--dock-h))] lg:h-full lg:border-r lg:border-ink/10`}>
          <Liste moi={moi} actuelle={ouverte} onChoisir={setOuverte} />
        </div>

        {ouverte && !seul ? (
          <div className="fixed inset-0 z-[55] lg:static lg:inset-auto lg:h-full">
            <Fil key={ouverte} moi={moi} autre={autre} lotInitial={lotInitial} onRetour={() => setOuverte(null)} />
          </div>
        ) : (
          <div className="hidden lg:flex items-center justify-center bg-[#efeae2] text-center p-8">
            <div className="max-w-xs space-y-2">
              <span className="w-16 h-16 mx-auto rounded-full bg-white text-ocean flex items-center justify-center"><Icon name="chat" className="!text-[2rem]" /></span>
              <p className="font-display text-xl font-semibold text-ink">Vos discussions</p>
              <p className="text-sm text-ink-soft">Choisissez une discussion à gauche, ou ouvrez un produit sur le marché pour écrire à un vendeur.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
