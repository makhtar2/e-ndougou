/**
 * Règles métier de la marketplace, sous forme de fonctions pures.
 * Les mêmes règles tournent sur le téléphone (réponse immédiate) et sur le serveur (version qui fait foi).
 * Pas de livraison : une commande confirmée est « prête au retrait » ; l'acheteur la retire chez le vendeur.
 */
import { ANNONCES_INITIALES, Annonce } from '@/data/annonces';
import {
  Boutique,
  CATEGORIES_AUTORISEES,
  COMMUNES_AUTORISEES,
  COULEURS_BOUTIQUE,
  ChaineState,
  Commande,
  CouleurBoutique,
  EMBLEMES,
  Evt,
  Lot,
  MODES_LISTE,
  MODES_PAIEMENT,
  Profil,
  RETRAITS,
  Role,
  TAUX_COMMISSION,
  UNITES_VENTE,
  boutiqueParDefaut,
  estVendeur,
  fcfa,
  refPaiement,
  telMasque,
  lotDe,
  lotDepuisAnnonce,
  nomAffiche,
  profilDe,
  profilDepuisAnnonce,
  slug as slugifier,
} from '@/data/chaine';

export interface NouveauProfil {
  nom: string;
  organisation?: string;
  role: Role;
  telephone: string;
  commune: string;
  genre?: 'F' | 'H';
  jeune?: boolean;
  /** Profil créé par un conseiller pour un tiers. */
  creePar?: string;
}

export interface NouveauLot {
  titre: string;
  produit: string;
  categorie: Lot['categorie'];
  unite: string;
  unites: number;
  prixUnite: number;
  stockage: string;
  commune: string;
  image?: string;
}

export interface ReglagesBoutique {
  nom: string;
  description: string;
  couleur: CouleurBoutique;
  embleme: string;
  retrait: string[];
  horaires: string;
}

/** Chaque action porte son id et son horodatage : le téléphone et le serveur produisent des données identiques. */
export type ActionChaine =
  | { type: 'creerProfil'; id: string; now: string; input: NouveauProfil }
  | { type: 'assurerLot'; now: string; annonce: Annonce }
  | { type: 'publierLot'; id: string; now: string; input: NouveauLot }
  | { type: 'majLot'; lotId: string; now: string; prixUnite?: number; ajouterUnites?: number; retirerDeLaVente?: boolean }
  | { type: 'majBoutique'; now: string; reglages: ReglagesBoutique }
  | { type: 'commander'; id: string; now: string; lotId: string; unites: number; retrait?: string; mode?: string; tel?: string }
  | { type: 'confirmer'; cmdId: string; now: string }
  | { type: 'refuser'; cmdId: string; now: string }
  | { type: 'annuler'; cmdId: string; now: string }
  | { type: 'retirer'; cmdId: string; now: string }
  | { type: 'noter'; cmdId: string; now: string; note: number; commentaire?: string };

export const TYPES_ACTION: ActionChaine['type'][] = ['creerProfil', 'assurerLot', 'publierLot', 'majLot', 'majBoutique', 'commander', 'confirmer', 'refuser', 'annuler', 'retirer', 'noter'];

export type Resultat = { ok: true; id?: string } | { ok: false; erreur: string };
const KO = (erreur: string): Resultat => ({ ok: false, erreur });

/** Texte nettoyé : sans caractères de contrôle, tronqué. */
const propre = (t: unknown, max: number) => String(t ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const entier = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;

const evt = (now: string, label: string, p: Profil | undefined, role?: Role): Evt => ({
  date: now,
  label,
  acteur: nomAffiche(p),
  role: role ?? p?.role ?? 'SYSTEME',
});

/** Numéros uniques : on prend le plus grand numéro existant + 1 (la longueur de la liste donnerait des doublons). */
const dernier = (valeurs: string[], plancher: number) => Math.max(plancher, ...valeurs.map((v) => parseInt(v.slice(-4), 10) || 0));
const prochaineRef = (s: ChaineState) => `CMD-26-${dernier(s.commandes.map((c) => c.ref), 999) + 1}`;
const numeroLot = (s: ChaineState) => dernier(s.lots.map((l) => l.code), 100) + 1;
const prochainCode = (s: ChaineState) => `WAL-26-${String(numeroLot(s)).padStart(4, '0')}`;

/** Adresse de boutique libre : « ma-boutique », sinon « ma-boutique-2 »… */
function slugLibre(s: ChaineState, nom: string, sauf?: string): string {
  const base = slugifier(nom) || 'boutique';
  const pris = new Set(s.profils.filter((p) => p.id !== sauf && p.boutique).map((p) => p.boutique!.slug));
  if (!pris.has(base)) return base;
  for (let i = 2; i < 1000; i++) if (!pris.has(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${Date.now().toString(36)}`;
}

const majCommande = (s: ChaineState, id: string, f: (c: Commande) => Commande): ChaineState => ({
  ...s,
  commandes: s.commandes.map((c) => (c.id === id ? f(c) : c)),
});

function transition(
  s: ChaineState,
  acteurId: string | null,
  cmdId: string,
  now: string,
  depuis: Commande['statut'],
  autorise: (c: Commande, moi: Profil) => boolean,
  appliquer: (c: Commande, moi: Profil) => Commande
): { state: ChaineState; resultat: Resultat } {
  const moi = profilDe(s, acteurId ?? undefined);
  const cmd = s.commandes.find((c) => c.id === cmdId);
  if (!moi) return { state: s, resultat: KO('Connectez-vous.') };
  if (!cmd) return { state: s, resultat: KO('Commande introuvable.') };
  if (cmd.statut !== depuis) return { state: s, resultat: KO('Cette commande a déjà évolué.') };
  if (!autorise(cmd, moi)) return { state: s, resultat: KO('Action non autorisée pour votre profil.') };
  return { state: majCommande(s, cmdId, (c) => ({ ...appliquer(c, moi), updatedAt: now })), resultat: { ok: true, id: cmdId } };
}

const rendreStock = (s: ChaineState, cmdId: string): ChaineState => {
  const c = s.commandes.find((x) => x.id === cmdId);
  if (!c) return s;
  return { ...s, lots: s.lots.map((l) => (l.id === c.lotId ? { ...l, disponiblesUnites: l.disponiblesUnites + c.unites } : l)) };
};

export function executer(s: ChaineState, a: ActionChaine, acteurId: string | null): { state: ChaineState; resultat: Resultat } {
  const moi = profilDe(s, acteurId ?? undefined);

  switch (a.type) {
    case 'creerProfil': {
      const i = a.input;
      const tel = String(i.telephone ?? '').replace(/\D/g, '');
      const roles: Role[] = ['VENDEUR', 'ACHETEUR'];
      if (!roles.includes(i.role)) return { state: s, resultat: KO('Rôle non autorisé.') };
      if (i.creePar && moi?.role !== 'ADMIN') return { state: s, resultat: KO('Seul un conseiller peut inscrire un tiers.') };
      const existant = s.profils.find((p) => p.telephone.replace(/\D/g, '') === tel && p.role === i.role);
      if (existant) return { state: s, resultat: { ok: true, id: existant.id } };
      const nom = propre(i.nom, 80);
      if (nom.length < 2 || tel.length < 9 || tel.length > 15) return { state: s, resultat: KO('Nom ou téléphone invalide.') };
      if (!COMMUNES_AUTORISEES.includes(i.commune)) return { state: s, resultat: KO('Commune inconnue.') };
      const base: Profil = {
        id: a.id,
        nom,
        organisation: propre(i.organisation, 100) || undefined,
        role: i.role,
        telephone: tel,
        commune: i.commune,
        genre: i.genre === 'F' || i.genre === 'H' ? i.genre : undefined,
        jeune: i.jeune ? true : undefined,
        verifie: Boolean(i.creePar),
        creePar: i.creePar ? moi?.id : undefined,
        createdAt: a.now,
      };
      // Un vendeur a sa boutique dès l'inscription : rien à configurer pour commencer
      const profil: Profil = estVendeur(base.role) ? { ...base, boutique: boutiqueParDefaut(base, slugLibre(s, boutiqueParDefaut(base).nom)) } : base;
      return { state: { ...s, profils: [...s.profils, profil] }, resultat: { ok: true, id: a.id } };
    }

    case 'assurerLot': {
      // On ne fait confiance qu'aux annonces connues du catalogue : jamais au contenu envoyé par le client
      const annonce = ANNONCES_INITIALES.find((x) => x.id === a.annonce?.id);
      if (!annonce) return { state: s, resultat: KO('Annonce inconnue.') };
      const lotId = `lot-${annonce.id}`;
      if (lotDe(s, lotId)) return { state: s, resultat: { ok: true, id: lotId } };
      const profil = profilDepuisAnnonce(annonce, a.now);
      const profils = s.profils.some((p) => p.id === profil.id) ? s.profils : [...s.profils, profil];
      const lot = lotDepuisAnnonce(annonce, numeroLot(s) - 100, a.now);
      return { state: { ...s, profils, lots: [...s.lots, lot] }, resultat: { ok: true, id: lotId } };
    }

    case 'publierLot': {
      if (!moi || !estVendeur(moi.role)) return { state: s, resultat: KO('Ouvrez d’abord votre boutique pour vendre.') };
      const i = a.input;
      const titre = propre(i.titre, 120);
      if (titre.length < 3) return { state: s, resultat: KO('Décrivez le produit (3 caractères minimum).') };
      if (!entier(i.unites, 1, 100_000) || !entier(i.prixUnite, 1, 50_000_000)) return { state: s, resultat: KO('Quantité ou prix invalide.') };
      const kg = UNITES_VENTE[i.unite];
      if (!kg) return { state: s, resultat: KO('Unité de vente inconnue.') };
      if (!CATEGORIES_AUTORISEES.includes(i.categorie)) return { state: s, resultat: KO('Catégorie inconnue.') };
      if (!COMMUNES_AUTORISEES.includes(i.commune)) return { state: s, resultat: KO('Commune inconnue.') };
      const image = typeof i.image === 'string' && i.image.startsWith('/') && !i.image.startsWith('//') ? i.image : '/produits/carottes.jpg';
      const lot: Lot = {
        id: a.id,
        code: prochainCode(s),
        titre,
        produit: propre(i.produit, 120) || titre,
        categorie: i.categorie,
        vendeurId: moi.id,
        commune: i.commune,
        unite: i.unite,
        kgParUnite: kg,
        stockUnites: i.unites,
        disponiblesUnites: i.unites,
        prixUnite: i.prixUnite,
        stockage: propre(i.stockage, 80) || 'Sur place',
        image,
        createdAt: a.now,
        evenements: [evt(a.now, `Produit mis en vente : ${i.unites} × ${i.unite} à ${i.prixUnite.toLocaleString('fr-FR')} FCFA`, moi)],
      };
      return { state: { ...s, lots: [lot, ...s.lots] }, resultat: { ok: true, id: lot.id } };
    }

    case 'majLot': {
      const lot = lotDe(s, a.lotId);
      if (!moi || !lot || lot.vendeurId !== moi.id) return { state: s, resultat: KO('Ce produit n’appartient pas à votre boutique.') };
      let maj = { ...lot };
      const notes: string[] = [];
      if (a.prixUnite !== undefined) {
        if (!entier(a.prixUnite, 1, 50_000_000)) return { state: s, resultat: KO('Prix invalide.') };
        maj = { ...maj, prixUnite: a.prixUnite };
        notes.push(`prix : ${a.prixUnite.toLocaleString('fr-FR')} FCFA`);
      }
      if (a.ajouterUnites !== undefined) {
        if (!entier(a.ajouterUnites, 1, 100_000)) return { state: s, resultat: KO('Quantité invalide.') };
        maj = { ...maj, stockUnites: maj.stockUnites + a.ajouterUnites, disponiblesUnites: maj.disponiblesUnites + a.ajouterUnites };
        notes.push(`+${a.ajouterUnites} ${lot.unite} en stock`);
      }
      if (a.retirerDeLaVente) {
        maj = { ...maj, disponiblesUnites: 0 };
        notes.push('retiré de la vente');
      }
      if (notes.length === 0) return { state: s, resultat: KO('Rien à modifier.') };
      maj = { ...maj, evenements: [...lot.evenements, evt(a.now, `Produit modifié : ${notes.join(', ')}`, moi)] };
      return { state: { ...s, lots: s.lots.map((l) => (l.id === lot.id ? maj : l)) }, resultat: { ok: true, id: lot.id } };
    }

    case 'majBoutique': {
      if (!moi || !estVendeur(moi.role)) return { state: s, resultat: KO('Seuls les vendeurs ont une boutique.') };
      const r = a.reglages;
      const nom = propre(r.nom, 60);
      if (nom.length < 3) return { state: s, resultat: KO('Donnez un nom à votre boutique (3 caractères minimum).') };
      if (!(r.couleur in COULEURS_BOUTIQUE)) return { state: s, resultat: KO('Couleur inconnue.') };
      if (!(EMBLEMES as readonly string[]).includes(r.embleme)) return { state: s, resultat: KO('Emblème inconnu.') };
      const retrait = (Array.isArray(r.retrait) ? r.retrait : []).filter((x) => (RETRAITS as readonly string[]).includes(x)).slice(0, 5);
      if (retrait.length === 0) return { state: s, resultat: KO('Choisissez au moins un lieu de retrait.') };
      const actuelle = moi.boutique;
      const boutique: Boutique = {
        slug: actuelle?.slug ?? slugLibre(s, nom, moi.id),
        nom,
        description: propre(r.description, 280),
        couleur: r.couleur,
        embleme: r.embleme,
        retrait,
        horaires: propre(r.horaires, 80),
      };
      return { state: { ...s, profils: s.profils.map((p) => (p.id === moi.id ? { ...p, organisation: nom, boutique } : p)) }, resultat: { ok: true, id: boutique.slug } };
    }

    case 'commander': {
      const lot = lotDe(s, a.lotId);
      if (!moi) return { state: s, resultat: KO('Connectez-vous pour commander.') };
      if (moi.role === 'ADMIN') return { state: s, resultat: KO('Un conseiller ne passe pas de commande.') };
      if (!lot) return { state: s, resultat: KO('Produit introuvable.') };
      if (lot.vendeurId === moi.id) return { state: s, resultat: KO('Vous ne pouvez pas commander dans votre propre boutique.') };
      if (!entier(a.unites, 1, 100_000)) return { state: s, resultat: KO('Quantité invalide.') };
      if (a.unites > lot.disponiblesUnites) return { state: s, resultat: KO(`Stock insuffisant : ${lot.disponiblesUnites} ${lot.unite} disponibles.`) };
      const vendeur = profilDe(s, lot.vendeurId);
      const lieux = vendeur?.boutique?.retrait ?? ['Chez le vendeur'];
      const retrait = a.retrait && lieux.includes(a.retrait) ? a.retrait : lieux[0];
      const mode = MODES_LISTE.find((m) => m === a.mode) ?? 'WAVE';
      if (a.tel !== undefined && a.tel.replace(/\D/g, '').length < 9) return { state: s, resultat: KO('Numéro de paiement invalide (9 chiffres).') };
      const sousTotal = a.unites * lot.prixUnite;
      const cmd: Commande = {
        id: a.id,
        ref: prochaineRef(s),
        lotId: lot.id,
        acheteurId: moi.id,
        vendeurId: lot.vendeurId,
        unites: a.unites,
        prixUnite: lot.prixUnite,
        sousTotal,
        commission: Math.round(sousTotal * TAUX_COMMISSION),
        retrait,
        statut: 'DEMANDEE',
        paiement: 'BLOQUE',
        paiementMode: mode,
        paiementRef: refPaiement(mode, a.id),
        paiementTel: telMasque(a.tel ?? moi.telephone),
        createdAt: a.now,
        updatedAt: a.now,
        evenements: [evt(a.now, `Commande de ${a.unites} × ${lot.unite} passée · ${fcfa(sousTotal)} payés via ${MODES_PAIEMENT[mode].label}, bloqués en séquestre (réf. ${refPaiement(mode, a.id)})`, moi)],
      };
      const lots = s.lots.map((l) => (l.id === lot.id ? { ...l, disponiblesUnites: l.disponiblesUnites - a.unites } : l));
      return { state: { ...s, lots, commandes: [cmd, ...s.commandes] }, resultat: { ok: true, id: cmd.id } };
    }

    case 'confirmer':
      return transition(
        s, acteurId, a.cmdId, a.now, 'DEMANDEE',
        (c, m) => c.vendeurId === m.id,
        (c, m) => ({ ...c, statut: 'CONFIRMEE', evenements: [...c.evenements, evt(a.now, `Commande confirmée · prête au retrait (${c.retrait})`, m)] })
      );

    case 'refuser': {
      const r = transition(
        s, acteurId, a.cmdId, a.now, 'DEMANDEE',
        (c, m) => c.vendeurId === m.id,
        (c, m) => ({ ...c, statut: 'REFUSEE', paiement: 'REMBOURSE', evenements: [...c.evenements, evt(a.now, `Commande refusée · ${fcfa(c.sousTotal)} remboursés à l’acheteur via ${MODES_PAIEMENT[c.paiementMode].label}`, m)] })
      );
      return r.resultat.ok ? { state: rendreStock(r.state, a.cmdId), resultat: r.resultat } : r;
    }

    case 'annuler': {
      const r = transition(
        s, acteurId, a.cmdId, a.now, 'DEMANDEE',
        (c, m) => c.acheteurId === m.id,
        (c, m) => ({ ...c, statut: 'ANNULEE', paiement: 'REMBOURSE', evenements: [...c.evenements, evt(a.now, `Commande annulée · ${fcfa(c.sousTotal)} remboursés via ${MODES_PAIEMENT[c.paiementMode].label}`, m)] })
      );
      return r.resultat.ok ? { state: rendreStock(r.state, a.cmdId), resultat: r.resultat } : r;
    }

    case 'retirer':
      return transition(
        s, acteurId, a.cmdId, a.now, 'CONFIRMEE',
        (c, m) => c.acheteurId === m.id,
        (c, m) => ({ ...c, statut: 'RETIREE', paiement: 'LIBERE', evenements: [...c.evenements, evt(a.now, `Retrait confirmé · ${fcfa(c.sousTotal - c.commission)} versés au vendeur via ${MODES_PAIEMENT[c.paiementMode].label} (commission E-Ndougou ${fcfa(c.commission)})`, m)] })
      );

    case 'noter': {
      const cmd = s.commandes.find((c) => c.id === a.cmdId);
      if (!moi) return { state: s, resultat: KO('Connectez-vous.') };
      if (!cmd || cmd.acheteurId !== moi.id) return { state: s, resultat: KO('Seul l’acheteur peut noter cette commande.') };
      if (cmd.statut !== 'RETIREE') return { state: s, resultat: KO('L’avis est possible après le retrait.') };
      if (cmd.avis) return { state: s, resultat: KO('Vous avez déjà donné votre avis.') };
      if (!entier(a.note, 1, 5)) return { state: s, resultat: KO('Note invalide (1 à 5).') };
      const commentaire = propre(a.commentaire, 200) || undefined;
      const vendeur = profilDe(s, cmd.vendeurId);
      return {
        state: majCommande(s, a.cmdId, (c) => ({
          ...c,
          avis: { note: a.note, commentaire, date: a.now },
          updatedAt: a.now,
          evenements: [...c.evenements, evt(a.now, `Avis laissé sur ${nomAffiche(vendeur)} : ${a.note}/5${commentaire ? ` · « ${commentaire} »` : ''}`, moi)],
        })),
        resultat: { ok: true, id: a.cmdId },
      };
    }
  }
}
