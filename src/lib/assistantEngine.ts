import { processVoiceQuery, VoiceActionResult } from '@/lib/voiceEngine';
import { PRODUITS_TYPES, ProduitType, produitDansTexte } from '@/data/catalogue';
import { ChaineState, Profil, estVendeur, fcfa, lotDe, STATUT_META, commandesDuProfil, boutiqueParDefaut } from '@/data/chaine';

/* ───────────────────────── Types ───────────────────────── */

export type WALIACard =
  | { kind: 'produit'; data: { cle: string; nom: string; unites: number; unite: string; prix: number } }
  | { kind: 'price'; data: NonNullable<VoiceActionResult['marketData']> }
  | { kind: 'weather'; data: NonNullable<VoiceActionResult['weatherData']> & { days: { jour: string; temp: number; icon: 'sun' | 'wind' | 'cloud' }[] } }
  | { kind: 'advice'; data: NonNullable<VoiceActionResult['adviceData']> }
  | { kind: 'stock'; data: { lots: { produit: string; dispo: number; unite: string; prix: number }[] } }
  | { kind: 'commandes'; data: { items: { id: string; ref: string; produit: string; statut: string; total: number; aConfirmer: boolean }[] } }
  | { kind: 'boutique'; data: { nom: string; slug: string; produits: number } };

/** Geste que WALIA peut faire à la place de la personne, après son accord (un bouton dans la réponse). */
export type WALIAGeste =
  | { type: 'ajout'; cle?: string; unites?: number; prix?: number }
  | { type: 'confirmer'; cmdId: string }
  | { type: 'partager' };

export interface WALIAAction {
  label: string;
  href?: string;
  prompt?: string;
  geste?: WALIAGeste;
}

export interface WALIAReply {
  intent: 'SALUT' | 'AJOUTER' | 'PRIX' | 'METEO' | 'CONSEIL' | 'STOCK' | 'COMMANDES' | 'CONFIRMER' | 'BOUTIQUE' | 'OUVRIR' | 'AIDE';
  lang: 'fr' | 'wo';
  text: string; // affiché
  speak: string; // lu à voix haute (wolof phonétisé pour une voix française)
  card?: WALIACard;
  actions?: WALIAAction[];
}

export interface Contexte {
  state: ChaineState;
  moi?: Profil;
}

/* ───────────────────────── Outils de langue ───────────────────────── */

/**
 * Rend un texte wolof prononçable par une voix française (les navigateurs n'ont pas de voix wolof).
 * Approximation phonétique : ë→eu, ñ→gn, x→kh, c→tch, j→dj, u/w→ou…
 */
export function wolofToSpeech(text: string): string {
  return text
    .toLowerCase()
    .replace(/fcfa/g, 'francs')
    .replace(/ñ/g, 'gn')
    .replace(/ŋ/g, 'ng')
    .replace(/ë/g, 'eu')
    .replace(/ó/g, 'o')
    .replace(/à/g, 'a')
    .replace(/x/g, 'kh')
    .replace(/c/g, 'tch')
    .replace(/j/g, 'dj')
    .replace(/\bw/g, 'ou')
    .replace(/u/g, 'ou')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'é')
    .replace(/oo/g, 'o')
    .replace(/ii/g, 'i');
}

interface Ligne {
  fr: string;
  wo: string;
}
const dire = (l: Ligne, lang: 'fr' | 'wo') => ({ text: lang === 'wo' ? l.wo : l.fr, speak: lang === 'wo' ? wolofToSpeech(l.wo) : l.fr });
const a = (t: string, mots: string[]) => mots.some((m) => t.includes(m));
const nombre = (n: number) => n.toLocaleString('fr-FR');

/* Nombres dits en wolof (« juróom fukk » = 50) */
const UNITES_WO: Record<string, number> = { benn: 1, ñaar: 2, naar: 2, ñett: 3, nett: 3, ñent: 4, nent: 4, juróom: 5, juroom: 5, fukk: 10, téeméer: 100, teemeer: 100, junni: 1000 };

/** Premier nombre trouvé dans la phrase, en chiffres ou en wolof simple. */
function nombresDans(t: string): number[] {
  const trouves: number[] = [];
  for (const m of t.matchAll(/\d[\d\s.,]*\d|\d/g)) {
    const n = Number(m[0].replace(/[\s.]/g, '').replace(',', '.'));
    if (Number.isFinite(n)) trouves.push(n);
  }
  if (trouves.length === 0) {
    const mots = t.split(/\s+/);
    for (let i = 0; i < mots.length; i++) {
      const v = UNITES_WO[mots[i]];
      if (!v) continue;
      // « ñaar fukk » = 20, « juróom fukk » = 50
      if (mots[i + 1] === 'fukk' && v < 10) {
        trouves.push(v * 10);
        i++;
      } else trouves.push(v);
    }
  }
  return trouves;
}

/** Extrait quantité et prix d'une phrase comme « 50 sacs d'oignon à 12000 francs ». */
export function quantitePrix(t: string): { unites?: number; prix?: number } {
  const prixM = t.match(/(\d[\d\s.]*)\s*(fcfa|cfa|francs?|f\b)/) ?? t.match(/(?:à|a|ci|prix|njëg)\s*(\d[\d\s.]{2,})/);
  const prix = prixM ? Number(prixM[1].replace(/[\s.]/g, '')) : undefined;
  const qteM = t.match(/(\d+)\s*(sacs?|saaku|kg|kilos?|tonnes?|caisses?|bidons?|paquets?)/);
  let unites = qteM ? Number(qteM[1]) : undefined;
  if (unites === undefined) {
    const autres = nombresDans(t).filter((n) => n !== prix);
    if (autres.length) unites = autres[0];
  }
  if (unites !== undefined && (unites < 1 || unites > 100000)) unites = undefined;
  return { unites, prix };
}

/* ───────────────────────── Moteur ───────────────────────── */

/** Réponses de WALIA : 100 % local, sans réseau, branchées sur la vraie boutique de la personne. */
export function askWALIA(input: string, lang: 'fr' | 'wo', ctx: Contexte): WALIAReply {
  const t = input.toLowerCase().replace(/[’‘]/g, "'").trim();
  const { state, moi } = ctx;
  const vendeur = Boolean(moi && estVendeur(moi.role));
  const mk = (intent: WALIAReply['intent'], l: Ligne, extra: Partial<Pick<WALIAReply, 'card' | 'actions'>> = {}): WALIAReply => ({ intent, lang, ...dire(l, lang), ...extra });

  const ouvrir = (): WALIAReply =>
    mk(
      'OUVRIR',
      {
        fr: 'Pour cela, il faut d’abord ouvrir votre boutique. C’est gratuit et ça prend deux minutes. Je vous y emmène ?',
        wo: 'Ngir loolu, ubbil sa butik ba pare. Dafa leer te amul njëg, ñaar minit rekk. Ndax ma yóbbu la fa ?',
      },
      { actions: [{ label: lang === 'wo' ? 'Ubbi sama butik' : 'Ouvrir ma boutique', href: '/vendre' }] }
    );

  if (a(t, ['salut', 'bonjour', 'bonsoir', 'salaam', 'nanga def', 'nanga', 'hello', 'aide', 'que peux', 'yaw', 'lu ngay'])) {
    return mk(
      'SALUT',
      {
        fr: moi ? `Bonjour ${moi.nom.split(' ')[0]}. Dites-moi : ajouter un produit, voir vos commandes, ou partager votre boutique.` : 'Bonjour. Je suis WALIA. Dites-moi ce que vous vendez, et je vous aide à ouvrir votre boutique.',
        wo: moi ? `Salaam aleekum ${moi.nom.split(' ')[0]}. Wax ma lu ngay bëgg : yokk benn jëf, gis say ndigal, walla yónnee sa butik.` : 'Salaam aleekum. WALIA laa. Wax ma lu ngay jaay, ma jàppale la ngir ubbi sa butik.',
      },
      {
        actions: vendeur
          ? [
              { label: lang === 'wo' ? 'Yokk benn jëf' : 'Ajouter un produit', geste: { type: 'ajout' } },
              { label: lang === 'wo' ? 'Say ndigal' : 'Mes commandes', prompt: 'Mes commandes' },
            ]
          : [{ label: lang === 'wo' ? 'Ubbi sama butik' : 'Ouvrir ma boutique', href: '/vendre' }],
      }
    );
  }

  /* Confirmer une commande */
  if (a(t, ['confirme', 'confirmer', 'accepte', 'nangu', 'waaw nangu', 'valide'])) {
    if (!moi || !vendeur) return ouvrir();
    const attente = commandesDuProfil(state, moi).filter((c) => c.vendeurId === moi.id && c.statut === 'DEMANDEE');
    if (attente.length === 0) return mk('CONFIRMER', { fr: 'Aucune commande n’attend votre réponse. Vous êtes à jour.', wo: 'Amul ndigal bu setlu. Yaw la nga sori.' });
    const c = attente[0];
    const nom = lotDe(state, c.lotId)?.produit ?? 'produit';
    return mk(
      'CONFIRMER',
      {
        fr: `La commande ${c.ref} : ${c.unites} de ${nom.toLowerCase()}, ${fcfa(c.sousTotal)}. Je la confirme ?`,
        wo: `Ndigal bi ${c.ref} : ${c.unites} ${nom.toLowerCase()}, ${nombre(c.sousTotal)} FCFA. Ndax ma nangu ko ?`,
      },
      { actions: [{ label: lang === 'wo' ? 'Waaw, nangu' : 'Oui, confirmer', geste: { type: 'confirmer', cmdId: c.id } }] }
    );
  }

  /* Commandes / clients */
  if (a(t, ['commande', 'ndigal', 'client', 'jënd', 'jend', 'vente', 'mes achats'])) {
    if (!moi) return ouvrir();
    const mes = commandesDuProfil(state, moi).sort((x, y) => y.createdAt.localeCompare(x.createdAt)).slice(0, 4);
    const attente = mes.filter((c) => c.vendeurId === moi.id && c.statut === 'DEMANDEE').length;
    if (mes.length === 0) {
      return mk('COMMANDES', { fr: 'Pas encore de commande. Partagez le lien de votre boutique pour que vos clients vous trouvent.', wo: 'Amul ndigal leegi. Yónnee sa lien ci WhatsApp ngir say kiliyaan gis la.' }, vendeur ? { actions: [{ label: lang === 'wo' ? 'Yónnee sa butik' : 'Partager ma boutique', geste: { type: 'partager' } }] } : undefined);
    }
    return mk(
      'COMMANDES',
      {
        fr: attente ? `Vous avez ${attente} commande${attente > 1 ? 's' : ''} à confirmer. Voici les dernières.` : 'Aucune commande à confirmer. Voici les dernières.',
        wo: attente ? `Am nga ${attente} ndigal yu war a nangu. Gis leen ci suuf.` : 'Amul ndigal bu war a nangu. Gis ci suuf yi mujj.',
      },
      {
        card: { kind: 'commandes', data: { items: mes.map((c) => ({ id: c.id, ref: c.ref, produit: lotDe(state, c.lotId)?.produit ?? 'Produit', statut: STATUT_META[c.statut].label, total: c.sousTotal, aConfirmer: c.vendeurId === moi.id && c.statut === 'DEMANDEE' })) } },
        actions: [{ label: lang === 'wo' ? 'Ubbi say ndigal' : 'Ouvrir mes commandes', href: '/espace' }],
      }
    );
  }

  /* Boutique / partage */
  if (a(t, ['boutique', 'butik', 'lien', 'partag', 'affiche', 'whatsapp', 'yónnee', 'yonnee', 'qr'])) {
    if (!moi || !vendeur) return ouvrir();
    const b = moi.boutique ?? boutiqueParDefaut(moi);
    const nb = state.lots.filter((l) => l.vendeurId === moi.id && l.disponiblesUnites > 0).length;
    return mk(
      'BOUTIQUE',
      {
        fr: `Votre boutique « ${b.nom} » est ouverte avec ${nb} produit${nb > 1 ? 's' : ''}. Envoyez le lien à vos clients sur WhatsApp.`,
        wo: `Sa butik « ${b.nom} » ubbi na, am na ${nb} jëf. Yónnee lien bi ci WhatsApp ngir say kiliyaan.`,
      },
      {
        card: { kind: 'boutique', data: { nom: b.nom, slug: b.slug, produits: nb } },
        actions: [
          { label: lang === 'wo' ? 'Yónnee ko' : 'Envoyer par WhatsApp', geste: { type: 'partager' } },
          { label: lang === 'wo' ? 'Affiche' : 'Affiche à imprimer', href: `/b/${b.slug}/affiche` },
        ],
      }
    );
  }

  /* Stock */
  if (a(t, ['stock', 'inventaire', 'mes produits', 'mes lots', 'sama jëf'])) {
    if (!moi || !vendeur) return ouvrir();
    const lots = state.lots.filter((l) => l.vendeurId === moi.id && l.disponiblesUnites > 0);
    if (lots.length === 0) {
      return mk('STOCK', { fr: 'Votre boutique est vide pour le moment. Ajoutons un premier produit.', wo: 'Sa butik amul dara leegi. Ñu yokk benn jëf.' }, { actions: [{ label: lang === 'wo' ? 'Yokk benn jëf' : 'Ajouter un produit', geste: { type: 'ajout' } }] });
    }
    return mk(
      'STOCK',
      { fr: `Vous avez ${lots.length} produit${lots.length > 1 ? 's' : ''} en vente.`, wo: `Am nga ${lots.length} jëf ci butik bi.` },
      { card: { kind: 'stock', data: { lots: lots.slice(0, 5).map((l) => ({ produit: l.produit, dispo: l.disponiblesUnites, unite: l.unite, prix: l.prixUnite })) } }, actions: [{ label: lang === 'wo' ? 'Yokk beneen' : 'Ajouter un produit', geste: { type: 'ajout' } }] }
    );
  }

  /* Ajouter un produit : « 50 sacs d'oignon à 12000 » */
  const produit = produitDansTexte(t);
  const { unites, prix } = quantitePrix(t);
  const veutAjouter = a(t, ['ajoute', 'ajouter', 'yokk', 'jaay', 'vendre', 'vends', 'dama am', 'j\'ai', 'jai', 'publier', 'mettre en vente']);
  if (veutAjouter || (produit && (unites || prix) && !a(t, ['prix', 'combien', 'njëg', 'niata', 'ñata']))) {
    if (!vendeur) return ouvrir();
    const type: ProduitType | undefined = produit;
    if (!type) {
      return mk('AJOUTER', { fr: 'Quel produit voulez-vous vendre ? Oignon, riz, tomate, piment…', wo: 'Lan nga bëgg a jaay ? Soble, ceeb, tamaate, kaani…' }, {
        actions: PRODUITS_TYPES.slice(0, 4).map((p) => ({ label: p.nom, prompt: `Ajoute ${p.nom}` })),
      });
    }
    const u = unites ?? type.quantites[1];
    const p = prix ?? type.prix;
    return mk(
      'AJOUTER',
      {
        fr: `${type.nom}, ${u} × ${type.unite}, à ${nombre(p)} FCFA${prix ? '' : ' (prix conseillé)'}. Je prépare le produit, vous vérifiez et vous validez.`,
        wo: `${type.nom}, ${u} × ${type.unite}, ci ${nombre(p)} FCFA${prix ? '' : ' (njëg bu ñu la digal)'}. Ma defar ko, nga xool te nga nangu.`,
      },
      {
        card: { kind: 'produit', data: { cle: type.cle, nom: type.nom, unites: u, unite: type.unite, prix: p } },
        actions: [{ label: lang === 'wo' ? 'Xool te nangu' : 'Vérifier et ajouter', geste: { type: 'ajout', cle: type.cle, unites: u, prix: p } }],
      }
    );
  }

  /* Prix, météo, conseil : données du moteur de base */
  const base = processVoiceQuery(input);
  if (base.intent === 'PRIX_MARCHE' && base.marketData) {
    const m = base.marketData;
    return mk(
      'PRIX',
      {
        fr: `Au marché Sor aujourd'hui, le sac de ${m.produit.toLowerCase()} est à ${nombre(m.prixSor)} FCFA. Ne vendez pas sous ${nombre(m.prixChamp)} FCFA au champ.`,
        wo: `Tey ci marse Sor, saaku ${m.produit.toLowerCase()} mi ngi ci ${nombre(m.prixSor)} FCFA. Bul ko jaay ci tool bi ci suuf ${nombre(m.prixChamp)} FCFA.`,
      },
      { card: { kind: 'price', data: m }, actions: vendeur ? [{ label: lang === 'wo' ? 'Jaay leegi' : 'Ajouter ce produit', geste: { type: 'ajout' } }] : undefined }
    );
  }

  if (base.intent === 'METEO_CONSEIL' && base.weatherData) {
    const w = base.weatherData;
    return mk(
      'METEO',
      {
        fr: `Pas de pluie à ${w.lieu}, ${w.temperature} degrés. Arrosez tôt le matin ou après 18 heures.`,
        wo: `Taw dootul ci ${w.lieu} tey, tàngoor bi mi ngi ci ${w.temperature} degre. Suqali sa ndox ci suba teel walla ginnaaw ngoon.`,
      },
      {
        card: {
          kind: 'weather',
          data: {
            ...w,
            days: [
              { jour: 'Auj.', temp: 39, icon: 'sun' },
              { jour: 'Demain', temp: 38, icon: 'wind' },
              { jour: 'Mer.', temp: 37, icon: 'sun' },
              { jour: 'Jeu.', temp: 35, icon: 'cloud' },
              { jour: 'Ven.', temp: 36, icon: 'sun' },
            ],
          },
        },
      }
    );
  }

  if (base.intent === 'CONSEIL_AGRO' && base.adviceData) {
    return mk(
      'CONSEIL',
      {
        fr: 'Évitez les produits chimiques non dosés : l’huile de neem avec du savon noir donne de bons résultats. Voulez-vous parler à un conseiller ?',
        wo: 'Bul jëfandikoo garab yu bon. Diw nim ak saabu bu ñuul dafa baax. Ndax bëgg nga wax ak conseiller ?',
      },
      { card: { kind: 'advice', data: base.adviceData }, actions: [{ label: lang === 'wo' ? 'Wax ak conseiller' : 'Parler à un conseiller', href: '/service-client' }] }
    );
  }

  return mk(
    'AIDE',
    {
      fr: 'Je n’ai pas bien compris. Vous pouvez dire par exemple : « ajoute 50 sacs d’oignon à 12000 », « mes commandes » ou « prix de l’oignon ».',
      wo: 'Dégguma bu baax. Wax ma ni : « yokk 50 saaku soble ci 12000 », « say ndigal » walla « njëgu soble ».',
    },
    {
      actions: vendeur
        ? [
            { label: lang === 'wo' ? 'Yokk benn jëf' : 'Ajouter un produit', geste: { type: 'ajout' } },
            { label: lang === 'wo' ? 'Say ndigal' : 'Mes commandes', prompt: 'Mes commandes' },
            { label: lang === 'wo' ? 'Njëg bi' : 'Prix du jour', prompt: 'Prix de l’oignon' },
          ]
        : [{ label: lang === 'wo' ? 'Ubbi sama butik' : 'Ouvrir ma boutique', href: '/vendre' }, { label: lang === 'wo' ? 'Njëg bi' : 'Prix du jour', prompt: 'Prix de l’oignon' }],
    }
  );
}
