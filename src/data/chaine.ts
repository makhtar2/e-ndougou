/**
 * Modèle de la marketplace E-Ndougou : des boutiques, des produits, des commandes à retirer chez le vendeur.
 * Profil (vendeur avec sa boutique, ou acheteur) → Lot (produit en vente) → Commande → avis.
 * Pas de livraison : l'acheteur retire sa commande au lieu choisi par le vendeur.
 * Données de démonstration déterministes ; persistance : voir chaineStore.ts (téléphone) et lib/chaineDb.ts (Neon).
 */
import { ANNONCES_INITIALES, Annonce } from '@/data/annonces';

/* ───────────────────────── Rôles ───────────────────────── */

export type Role = 'VENDEUR' | 'ACHETEUR' | 'ADMIN';

export const ROLE_META: Record<Role, { label: string; pluriel: string; icon: string; tagline: string; tone: string }> = {
  VENDEUR: { label: 'Vendeur', pluriel: 'Vendeurs', icon: 'storefront', tagline: 'J’ouvre ma boutique et je vends', tone: 'bg-ocean text-white' },
  ACHETEUR: { label: 'Acheteur', pluriel: 'Acheteurs', icon: 'shopping_bag', tagline: 'J’achète des produits locaux', tone: 'bg-abyss text-white' },
  ADMIN: { label: 'Conseiller E-Ndougou', pluriel: 'Conseillers', icon: 'support_agent', tagline: 'J’accompagne les vendeurs', tone: 'bg-ink text-white' },
};

export const estVendeur = (r: Role) => r === 'VENDEUR';

/* ───────────────────────── Boutique ───────────────────────── */

export const COULEURS_BOUTIQUE = {
  forest: { label: 'Vert', hex: '#006425', doux: '#eaf3e4' },
  earth: { label: 'Terre', hex: '#7a5230', doux: '#f3ede1' },
  sun: { label: 'Soleil', hex: '#c27d00', doux: '#fff4d9' },
  sky: { label: 'Fleuve', hex: '#1f6f8b', doux: '#e3f1f6' },
  rose: { label: 'Hibiscus', hex: '#b4325a', doux: '#fbe9ef' },
  ink: { label: 'Nuit', hex: '#2b3328', doux: '#ecefe9' },
} as const;
/** Dégradé doux à partir d'une couleur : jamais d'aplat. */
export const degrade = (hex: string) => `linear-gradient(135deg, ${hex} 0%, color-mix(in srgb, ${hex} 62%, white) 100%)`;

export type CouleurBoutique = keyof typeof COULEURS_BOUTIQUE;

export const EMBLEMES = ['storefront', 'agriculture', 'set_meal', 'sailing', 'warehouse', 'spa', 'grass', 'yard', 'water_drop', 'shopping_bag'] as const;

/** Lieux de retrait que le vendeur peut proposer (l'acheteur vient chercher sa commande). */
export const RETRAITS = ['Au champ', 'Au marché Sor', 'Au quai de pêche (Guet Ndar)', 'À la chambre froide', 'En boutique', 'À l’usine / au magasin', 'Devant chez moi'] as const;

export interface Boutique {
  slug: string;
  nom: string;
  description: string;
  couleur: CouleurBoutique;
  embleme: string;
  retrait: string[];
  horaires: string;
}

/* ───────────────────────── Types ───────────────────────── */

export interface Profil {
  id: string;
  nom: string;
  organisation?: string;
  role: Role;
  telephone: string;
  commune: string;
  genre?: 'F' | 'H';
  jeune?: boolean;
  verifie: boolean;
  creePar?: string;
  createdAt: string;
  /** Boutique du vendeur : créée en même temps que son profil, personnalisable ensuite. */
  boutique?: Boutique;
}

export interface Evt {
  date: string;
  label: string;
  acteur: string;
  role: Role | 'SYSTEME';
}

export interface Lot {
  id: string;
  code: string;
  annonceId?: string;
  titre: string;
  produit: string;
  categorie: Annonce['categorie'];
  vendeurId: string;
  commune: string;
  unite: string; // ex. « sac 25 kg »
  kgParUnite: number;
  stockUnites: number;
  disponiblesUnites: number;
  prixUnite: number;
  stockage: string;
  parentLotId?: string;
  image: string;
  createdAt: string;
  evenements: Evt[];
}

export type StatutCommande = 'DEMANDEE' | 'CONFIRMEE' | 'RETIREE' | 'REFUSEE' | 'ANNULEE';

export const STATUT_META: Record<StatutCommande, { label: string; tone: string; etape: number }> = {
  DEMANDEE: { label: 'À confirmer', tone: 'bg-coral-soft text-coral-deep', etape: 1 },
  CONFIRMEE: { label: 'Prête au retrait', tone: 'bg-lagoon-soft text-ocean', etape: 2 },
  RETIREE: { label: 'Retirée', tone: 'bg-ocean text-white', etape: 3 },
  REFUSEE: { label: 'Refusée', tone: 'bg-rose-100 text-rose-800', etape: 0 },
  ANNULEE: { label: 'Annulée', tone: 'bg-rose-100 text-rose-800', etape: 0 },
};

/** Moyens de paiement mobile du Sénégal. Dans le prototype, la transaction est simulée : aucun argent réel ne circule. */
export type ModePaiement = 'WAVE' | 'ORANGE_MONEY';
export const MODES_PAIEMENT: Record<ModePaiement, { label: string; court: string; couleur: string; texte: string; prefixe: string; ussd: string }> = {
  WAVE: { label: 'Wave', court: 'Wave', couleur: '#1dc8ff', texte: '#00334a', prefixe: 'WV', ussd: 'Wave' },
  ORANGE_MONEY: { label: 'Orange Money', court: 'Orange Money', couleur: '#ff7900', texte: '#ffffff', prefixe: 'OM', ussd: 'Orange Money (#144#)' },
};
export const MODES_LISTE = Object.keys(MODES_PAIEMENT) as ModePaiement[];

/** Référence de transaction stable, calculée à partir de l'identifiant de la commande. */
export function refPaiement(mode: ModePaiement, cmdId: string): string {
  let h = 7;
  for (const ch of cmdId) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return `${MODES_PAIEMENT[mode].prefixe}${String(h % 100_000_000).padStart(8, '0')}`;
}

/** Numéro de téléphone caché : seuls les 2 derniers chiffres restent visibles. */
export function telMasque(tel: string): string {
  const d = tel.replace(/\D/g, '').slice(-9);
  return d.length < 9 ? '•••' : `${d.slice(0, 2)} ••• •• ${d.slice(-2)}`;
}

export interface Commande {
  id: string;
  ref: string;
  lotId: string;
  acheteurId: string;
  vendeurId: string;
  unites: number;
  prixUnite: number;
  sousTotal: number;
  commission: number; // prélevée sur le vendeur quand l'acheteur confirme le retrait
  /** Lieu où l'acheteur vient chercher sa commande. */
  retrait: string;
  statut: StatutCommande;
  paiement: 'BLOQUE' | 'LIBERE' | 'REMBOURSE';
  /** Moyen de paiement choisi par l'acheteur, avec la référence de la transaction et son numéro masqué. */
  paiementMode: ModePaiement;
  paiementRef: string;
  paiementTel: string;
  /** Avis laissé par l'acheteur après le retrait. */
  avis?: { note: number; commentaire?: string; date: string };
  createdAt: string;
  updatedAt: string;
  evenements: Evt[];
}

export interface ChaineState {
  profils: Profil[];
  lots: Lot[];
  commandes: Commande[];
  sessionId: string | null;
}

/* ───────────────────────── Constantes métier ───────────────────────── */

export const TAUX_COMMISSION = 0.03; // 3 % prélevés sur le vendeur quand le retrait est confirmé

const COORDS: Record<string, [number, number]> = {
  Podor: [16.653, -14.958],
  'Ross-Béthio': [16.295, -16.143],
  Dagana: [16.518, -15.502],
  Diama: [16.216, -16.417],
  'Saint-Louis': [16.023, -16.495],
  'Saint-Louis (Sor)': [16.023, -16.495],
  'Rao / Gandiol': [15.932, -16.442],
  'Guet Ndar': [16.019, -16.509],
  Dakar: [14.716, -17.467],
};

export const fcfa = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;

/** Unités de vente autorisées et leur poids : la valeur envoyée par un client n'est jamais crue sur parole. */
export const UNITES_VENTE: Record<string, number> = {
  'sac 25 kg': 25,
  'sac 50 kg': 50,
  'sac 5 kg': 5,
  kg: 1,
  tonne: 1000,
  'caisse 25 kg': 25,
  carton: 9.6,
  'bidon 5 L': 4.6,
};
export const COMMUNES_AUTORISEES = ['Ross-Béthio', 'Podor', 'Dagana', 'Diama', 'Saint-Louis', 'Saint-Louis (Sor)', 'Rao / Gandiol', 'Guet Ndar', 'Dakar'];
export const CATEGORIES_AUTORISEES: Annonce['categorie'][] = ['LÉGUMES', 'CÉRÉALES', 'FRUITS', 'TRANSFORMÉS', 'POISSONS'];

/* ───────────────────────── Conversion annonces → lots ───────────────────────── */

function kgParUniteDepuis(unitePrix: string): { unite: string; kg: number } {
  const u = unitePrix.toLowerCase();
  const m = u.match(/(\d+)\s*kg/);
  if (u.includes('tonne')) return { unite: 'tonne', kg: 1000 };
  if (u.includes('sac') && m) return { unite: `sac ${m[1]} kg`, kg: Number(m[1]) };
  if (u.includes('carton')) return { unite: 'carton', kg: 9.6 };
  if (u.includes('caisse')) return { unite: 'caisse 25 kg', kg: 25 };
  if (u.includes('sac')) return { unite: 'sac 25 kg', kg: 25 };
  return { unite: 'kg', kg: 1 };
}

function stockEnKg(quantite: string, kgUnite: number): number {
  const q = quantite.toLowerCase().replace(/\s/g, '');
  const n = parseFloat(q.replace(',', '.').match(/[\d.]+/)?.[0] ?? '0');
  if (q.includes('tonne')) return n * 1000;
  if (q.includes('carton')) return n * 9.6;
  if (q.includes('sac')) return n * kgUnite;
  return n; // kg
}

export const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export { slug as slugify };

export function profilIdDepuisVendeur(v: { nom: string }): string {
  return `v-${slug(v.nom)}`;
}

/** Boutique créée automatiquement avec le profil d'un vendeur : il n'a rien à configurer pour commencer. */
export function boutiqueParDefaut(p: Pick<Profil, 'nom' | 'organisation' | 'role' | 'commune'>, slugDispo?: string): Boutique {
  const nom = (p.organisation || `Boutique de ${p.nom.split(' ')[0]}`).slice(0, 60);
  const description = `Produits locaux de ${p.commune}, vendus directement par ceux qui les font.`;
  return { slug: slugDispo ?? (slug(nom) || 'boutique'), nom, description, couleur: 'forest', embleme: 'storefront', retrait: ['Au marché Sor', 'Chez le vendeur'], horaires: 'Tous les jours, 8 h à 18 h' };
}

export function profilDepuisAnnonce(a: Annonce, createdAt: string): Profil {
  const base: Profil = {
    id: profilIdDepuisVendeur(a.vendeur),
    nom: a.vendeur.nom,
    organisation: a.vendeur.entreprise,
    role: 'VENDEUR',
    telephone: a.vendeur.telephone,
    commune: a.commune,
    verifie: Boolean(a.vendeur.verifie),
    createdAt,
  };
  return { ...base, boutique: boutiqueParDefaut(base) };
}

export function lotDepuisAnnonce(a: Annonce, index: number, createdAt: string): Lot {
  const { unite, kg } = kgParUniteDepuis(a.unitePrix);
  const kgTotal = stockEnKg(a.quantite, kg);
  const unites = Math.max(1, Math.round(kgTotal / kg));
  const vendeurId = profilIdDepuisVendeur(a.vendeur);
  return {
    id: `lot-${a.id}`,
    code: `WAL-26-${String(100 + index).padStart(4, '0')}`,
    annonceId: a.id,
    titre: a.titre,
    produit: a.produitDetail || a.titre,
    categorie: a.categorie,
    vendeurId,
    commune: a.commune,
    unite,
    kgParUnite: kg,
    stockUnites: unites,
    disponiblesUnites: unites,
    prixUnite: a.prix,
    stockage: a.conditionStockage ?? 'Hangar ventilé',
    image: a.imageUrl,
    createdAt,
    evenements: [{ date: createdAt, label: `Produit mis en vente : ${a.quantite}`, acteur: a.vendeur.entreprise || a.vendeur.nom, role: 'VENDEUR' }],
  };
}

/* ───────────────────────── Données de démonstration ───────────────────────── */

const BASE = '2026-10-01T08:00:00.000Z';
const moisAvant = (m: number, jour = 10) => {
  const d = new Date(BASE);
  d.setUTCMonth(d.getUTCMonth() - m);
  d.setUTCDate(jour);
  return d.toISOString();
};

const COMMERCANTS: Profil[] = [
  {
    id: 'c-mame-diarra', nom: 'Mame Diarra Sy', organisation: 'Fruits & Légumes Mame Diarra', role: 'VENDEUR', telephone: '772228899', commune: 'Saint-Louis', genre: 'F', jeune: true, verifie: true, createdAt: moisAvant(6),
    boutique: { slug: 'mame-diarra', nom: 'Fruits & Légumes Mame Diarra', description: 'Mangues, citrons et légumes frais du Gandiol, au marché Sor depuis 2019.', couleur: 'sun', embleme: 'storefront', retrait: ['En boutique', 'Au marché Sor'], horaires: 'Tous les jours, 7 h à 19 h' },
  },
  {
    id: 'c-keur-ndar', nom: 'Pape Ndiaye', organisation: 'Épicerie Keur Ndar', role: 'VENDEUR', telephone: '774417722', commune: 'Saint-Louis', genre: 'H', jeune: true, verifie: true, createdAt: moisAvant(5),
    boutique: { slug: 'keur-ndar', nom: 'Épicerie Keur Ndar', description: 'Farines locales, huile d’arachide et produits du terroir de la Vallée.', couleur: 'rose', embleme: 'shopping_bag', retrait: ['En boutique'], horaires: 'Lundi au samedi, 8 h à 20 h' },
  },
  {
    id: 'c-guet-ndar', nom: 'Moussa Guèye', organisation: 'Mareyage Guet Ndar', role: 'VENDEUR', telephone: '776650011', commune: 'Guet Ndar', genre: 'H', verifie: true, createdAt: moisAvant(4),
    boutique: { slug: 'mareyage-guet-ndar', nom: 'Mareyage Guet Ndar', description: 'Poisson frais débarqué chaque matin par les pirogues de Guet Ndar, conservé sous glace.', couleur: 'sky', embleme: 'sailing', retrait: ['Au quai de pêche (Guet Ndar)', 'À la chambre froide'], horaires: 'Tous les jours, 6 h à 14 h (arrivée des pirogues)' },
  },
  {
    id: 'c-fleuve-poisson', nom: 'Ndèye Fatou Diop', organisation: 'Poissons du Fleuve Ndèye Fatou', role: 'VENDEUR', telephone: '778823344', commune: 'Saint-Louis (Sor)', genre: 'F', jeune: true, verifie: true, createdAt: moisAvant(3),
    boutique: { slug: 'poissons-du-fleuve', nom: 'Poissons du Fleuve Ndèye Fatou', description: 'Tilapia, silure et crevettes du fleuve Sénégal, vendus frais au marché Sor.', couleur: 'sky', embleme: 'set_meal', retrait: ['Au marché Sor', 'À la chambre froide'], horaires: 'Lundi au samedi, 7 h à 15 h' },
  },
];

const AUTRES_PROFILS: Profil[] = [
  ...COMMERCANTS,
  { id: 'a-fall', nom: 'Cheikh Fall', organisation: 'Ets Fall & Frères', role: 'ACHETEUR', telephone: '771002030', commune: 'Saint-Louis', genre: 'H', verifie: true, createdAt: moisAvant(7) },
  { id: 'a-djoloff', nom: 'Marième Sy', organisation: 'Restaurant Le Djoloff', role: 'ACHETEUR', telephone: '772003040', commune: 'Saint-Louis', genre: 'F', jeune: true, verifie: true, createdAt: moisAvant(5) },
  { id: 'a-sandaga', nom: 'Ibrahima Gaye', organisation: 'Grossiste Sandaga', role: 'ACHETEUR', telephone: '773004050', commune: 'Dakar', genre: 'H', verifie: true, createdAt: moisAvant(6) },
  { id: 'adm-1', nom: 'Aïssatou Ndiaye', organisation: 'E-Ndougou · Conseillère Ross-Béthio', role: 'ADMIN', telephone: '770001122', commune: 'Ross-Béthio', genre: 'F', jeune: true, verifie: true, createdAt: moisAvant(8) },
];

/** Produits des commerçants (pas d'annonce d'origine). */
function lotsCommercants(): Lot[] {
  const def = [
    { id: 'lot-c-mangues', code: 'WAL-26-0111', titre: 'Mangues Kent bien mûres', produit: 'Mangues Kent', categorie: 'FRUITS' as const, vendeurId: 'c-mame-diarra', unite: 'kg', kg: 1, unites: 800, prix: 650, image: '/produits/mangue.jpg' },
    { id: 'lot-c-carottes', code: 'WAL-26-0112', titre: 'Carottes croquantes de Dagana', produit: 'Carottes', categorie: 'LÉGUMES' as const, vendeurId: 'c-mame-diarra', unite: 'kg', kg: 1, unites: 300, prix: 900, image: '/produits/carottes.jpg' },
    { id: 'lot-c-aubergines', code: 'WAL-26-0113', titre: 'Aubergines violettes de Podor', produit: 'Aubergines', categorie: 'LÉGUMES' as const, vendeurId: 'c-keur-ndar', unite: 'kg', kg: 1, unites: 120, prix: 6500, image: '/produits/aubergine.jpg' },
    { id: 'lot-c-tomates', code: 'WAL-26-0114', titre: 'Tomates fraîches de plein champ', produit: 'Tomates', categorie: 'LÉGUMES' as const, vendeurId: 'c-keur-ndar', unite: 'kg', kg: 1, unites: 200, prix: 2800, image: '/produits/tomates.jpg' },
    { id: 'lot-c-citrons', code: 'WAL-26-0115', titre: 'Citrons jaunes bien juteux', produit: 'Citrons', categorie: 'FRUITS' as const, vendeurId: 'c-keur-ndar', unite: 'kg', kg: 1, unites: 450, prix: 750, image: '/produits/citrons.png' },
    { id: 'lot-c-thiof', code: 'WAL-26-0116', titre: 'Thiof frais du matin, sous glace', produit: 'Thiof', categorie: 'POISSONS' as const, vendeurId: 'c-guet-ndar', unite: 'kg', kg: 1, unites: 60, prix: 5500, image: '/produits/thiof.jpg' },
    { id: 'lot-c-yaboy', code: 'WAL-26-0117', titre: 'Yaboy (sardinelle) en caisse', produit: 'Yaboy', categorie: 'POISSONS' as const, vendeurId: 'c-guet-ndar', unite: 'caisse 25 kg', kg: 25, unites: 40, prix: 9000, image: '/produits/yaboy.jpg' },
    { id: 'lot-c-capitaine', code: 'WAL-26-0118', titre: 'Capitaine entier, pêche de nuit', produit: 'Capitaine', categorie: 'POISSONS' as const, vendeurId: 'c-guet-ndar', unite: 'kg', kg: 1, unites: 45, prix: 4000, image: '/produits/capitaine.jpg' },
    { id: 'lot-c-tilapia', code: 'WAL-26-0119', titre: 'Tilapia du fleuve vidé', produit: 'Tilapia', categorie: 'POISSONS' as const, vendeurId: 'c-fleuve-poisson', unite: 'kg', kg: 1, unites: 120, prix: 1800, image: '/produits/tilapia.jpg' },
    { id: 'lot-c-crevettes', code: 'WAL-26-0120', titre: 'Crevettes fraîches du fleuve', produit: 'Crevettes', categorie: 'POISSONS' as const, vendeurId: 'c-fleuve-poisson', unite: 'kg', kg: 1, unites: 35, prix: 6000, image: '/produits/crevettes.jpg' },
  ];
  return def.map((d) => {
    const vendeur = COMMERCANTS.find((c) => c.id === d.vendeurId)!;
    const poisson = d.categorie === 'POISSONS';
    return {
    id: d.id,
    code: d.code,
    titre: d.titre,
    produit: d.produit,
    categorie: d.categorie,
    vendeurId: d.vendeurId,
    commune: vendeur.commune,
    unite: d.unite,
    kgParUnite: d.kg,
    stockUnites: d.unites,
    disponiblesUnites: d.unites,
    prixUnite: d.prix,
    stockage: poisson ? 'Sous glace' : 'En boutique',
    image: d.image,
    createdAt: moisAvant(5),
    evenements: [{ date: moisAvant(5), label: `Produit mis en vente : ${d.unites} × ${d.unite}`, acteur: vendeur.organisation ?? vendeur.nom, role: 'VENDEUR' as Role }],
    };
  });
}

// Genre / jeunesse des vendeurs issus des annonces (indicateurs d'impact)
const IMPACT_VENDEURS: Record<string, { genre: 'F' | 'H'; jeune?: boolean }> = {
  'v-awa-ndiaye': { genre: 'F' },
  'v-fatou-kine-sarr': { genre: 'F', jeune: true },
  'v-mamadou-ba': { genre: 'H' },
  'v-sina-diagne': { genre: 'F', jeune: true },
  'v-samba-diallo': { genre: 'H' },
  'v-moustapha-fall': { genre: 'H' },
  'v-abdoulaye-ly': { genre: 'H' },
  'v-babacar-fall': { genre: 'H', jeune: true },
  'v-papa-ibrahima-ndiaye': { genre: 'H', jeune: true },
  'v-amadou-diop': { genre: 'H', jeune: true },
};

// Provenance : produit transformé → lot brut d'origine (affichée sur le passeport du lot)
const FILIATION: Record<string, string> = {
  'ann-trans-1': 'ann-prod-2', // riz blanc ← paddy
  'ann-trans-2': 'ann-prod-3', // concentré ← tomates
  'ann-trans-4': 'ann-prod-1', // oignon séché ← oignon violet
};

type Seed = [lot: string, acheteur: string, unites: number, moisAvant: number, statut: StatutCommande];
const COMMANDES_SEED: Seed[] = [
  ['lot-ann-prod-2', 'v-sina-diagne', 400, 6, 'RETIREE'],
  ['lot-ann-prod-1', 'a-fall', 120, 5, 'RETIREE'],
  ['lot-ann-prod-3', 'v-moustapha-fall', 900, 5, 'RETIREE'],
  ['lot-ann-trans-1', 'a-sandaga', 150, 4, 'RETIREE'],
  ['lot-ann-prod-1', 'v-abdoulaye-ly', 200, 4, 'RETIREE'],
  ['lot-ann-trans-2', 'a-fall', 60, 3, 'RETIREE'],
  ['lot-ann-prod-4', 'a-djoloff', 700, 3, 'RETIREE'],
  ['lot-c-mangues', 'a-djoloff', 120, 3, 'RETIREE'],
  ['lot-ann-trans-1', 'a-fall', 100, 2, 'RETIREE'],
  ['lot-ann-prod-5', 'a-djoloff', 150, 2, 'RETIREE'],
  ['lot-c-aubergines', 'a-fall', 20, 2, 'RETIREE'],
  ['lot-ann-prod-1', 'a-sandaga', 160, 1, 'RETIREE'],
  ['lot-ann-trans-3', 'a-fall', 80, 1, 'RETIREE'],
  ['lot-c-tomates', 'a-djoloff', 40, 1, 'RETIREE'],
  ['lot-ann-prod-2', 'v-sina-diagne', 500, 0, 'CONFIRMEE'],
  ['lot-ann-prod-3', 'a-djoloff', 300, 0, 'CONFIRMEE'],
  ['lot-ann-prod-1', 'a-fall', 90, 0, 'DEMANDEE'],
  ['lot-ann-trans-1', 'a-sandaga', 120, 0, 'DEMANDEE'],
  ['lot-c-carottes', 'a-fall', 30, 0, 'DEMANDEE'],
  ['lot-ann-prod-6', 'a-djoloff', 100, 0, 'CONFIRMEE'],
];

const AVIS: [number, string | undefined][] = [
  [5, 'Produit de très bonne qualité, bien emballé.'],
  [4, undefined],
  [5, 'Bon produit, sacs propres. Je recommande.'],
  [5, undefined],
  [4, 'Un peu d’attente au retrait, mais la marchandise est conforme.'],
  [5, undefined],
  [5, 'Exactement comme sur la photo.'],
  [4, undefined],
  [5, 'Sérieux et ponctuel.'],
  [5, undefined],
  [4, undefined],
];

function construireSeed(): ChaineState {
  const profilsMap = new Map<string, Profil>();
  ANNONCES_INITIALES.forEach((a) => {
    const p = profilDepuisAnnonce(a, moisAvant(8));
    const imp = IMPACT_VENDEURS[p.id];
    profilsMap.set(p.id, { ...p, ...imp });
  });
  AUTRES_PROFILS.forEach((p) => profilsMap.set(p.id, p));

  const lots = [
    ...ANNONCES_INITIALES.map((a, i) => {
      const l = lotDepuisAnnonce(a, i + 1, moisAvant(7));
      const parent = FILIATION[a.id];
      return parent ? { ...l, parentLotId: `lot-${parent}` } : l;
    }),
    ...lotsCommercants(),
  ];
  const lotsParId = new Map(lots.map((l) => [l.id, l]));

  const commandes: Commande[] = COMMANDES_SEED.map(([lotId, acheteurId, unites, mAvant, statut], i) => {
    const lot = lotsParId.get(lotId)!;
    const acheteur = profilsMap.get(acheteurId)!;
    const vendeur = profilsMap.get(lot.vendeurId)!;
    const sousTotal = unites * lot.prixUnite;
    const jour = 8 + (i % 14);
    const date = mAvant === 0 ? new Date(new Date(BASE).getTime() - (20 - i) * 86_400_000 * 0.7).toISOString() : moisAvant(mAvant, jour);
    const nomAch = acheteur.organisation || acheteur.nom;
    const nomVen = vendeur.organisation || vendeur.nom;
    const retrait = vendeur.boutique?.retrait[0] ?? 'En boutique';
    const mode: ModePaiement = i % 3 === 0 ? 'ORANGE_MONEY' : 'WAVE';
    const evenements: Evt[] = [{ date, label: `Commande de ${unites} × ${lot.unite} passée · paiement ${MODES_PAIEMENT[mode].label} bloqué en séquestre (réf. ${refPaiement(mode, `cmd-seed-${i + 1}`)})`, acteur: nomAch, role: acheteur.role }];
    if (statut !== 'DEMANDEE') evenements.push({ date, label: `Commande confirmée · prête au retrait (${retrait})`, acteur: nomVen, role: vendeur.role });
    if (statut === 'RETIREE') evenements.push({ date, label: `Retrait confirmé · ${fcfa(sousTotal - Math.round(sousTotal * TAUX_COMMISSION))} versés au vendeur via ${MODES_PAIEMENT[mode].label}`, acteur: nomAch, role: acheteur.role });
    const avis = statut === 'RETIREE' ? AVIS[i % AVIS.length] : undefined;
    return {
      id: `cmd-seed-${i + 1}`,
      ref: `CMD-26-${String(1000 + i)}`,
      lotId: lot.id,
      acheteurId,
      vendeurId: lot.vendeurId,
      unites,
      prixUnite: lot.prixUnite,
      sousTotal,
      commission: Math.round(sousTotal * TAUX_COMMISSION),
      retrait,
      statut,
      paiement: statut === 'RETIREE' ? 'LIBERE' : 'BLOQUE',
      paiementMode: mode,
      paiementRef: refPaiement(mode, `cmd-seed-${i + 1}`),
      paiementTel: telMasque(acheteur.telephone),
      createdAt: date,
      updatedAt: date,
      evenements,
      avis: avis ? { note: avis[0], commentaire: avis[1], date } : undefined,
    };
  });

  // Les stocks disponibles tiennent compte des commandes actives
  const consommes = new Map<string, number>();
  commandes.forEach((c) => {
    if (c.statut !== 'REFUSEE' && c.statut !== 'ANNULEE') consommes.set(c.lotId, (consommes.get(c.lotId) ?? 0) + c.unites);
  });
  const lotsFinal = lots.map((l) => ({ ...l, disponiblesUnites: Math.max(0, l.stockUnites - (consommes.get(l.id) ?? 0)) }));

  return { profils: [...profilsMap.values()], lots: lotsFinal, commandes, sessionId: null };
}

export const SEED: ChaineState = construireSeed();

/* ───────────────────────── Sélecteurs ───────────────────────── */

export const profilDe = (s: ChaineState, id?: string) => s.profils.find((p) => p.id === id);
export const lotDe = (s: ChaineState, id: string) => s.lots.find((l) => l.id === id);
export const nomAffiche = (p?: Profil) => (p ? p.organisation || p.nom : 'Inconnu');

export const boutiquesDe = (s: ChaineState) => s.profils.filter((p) => p.boutique && estVendeur(p.role));
export const boutiqueParSlug = (s: ChaineState, slugBoutique: string) => s.profils.find((p) => p.boutique?.slug === slugBoutique);

/** Commandes qui concernent le profil (en tant que vendeur ou acheteur). */
export function commandesDuProfil(s: ChaineState, p: Profil): Commande[] {
  if (p.role === 'ADMIN') return s.commandes;
  return s.commandes.filter((c) => c.vendeurId === p.id || c.acheteurId === p.id);
}

export interface Serie {
  label: string;
  value: number;
}

/** Cumul mensuel (6 derniers mois) d'une valeur calculée sur des commandes. */
export function serieMensuelle(commandes: Commande[], valeur: (c: Commande) => number, mois = 6): Serie[] {
  const ref = new Date(BASE);
  const buckets: Serie[] = [];
  for (let i = mois - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() - i, 1));
    buckets.push({ label: d.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' }).replace('.', ''), value: 0 });
  }
  commandes.forEach((c) => {
    const d = new Date(c.createdAt);
    const diff = (ref.getUTCFullYear() - d.getUTCFullYear()) * 12 + (ref.getUTCMonth() - d.getUTCMonth());
    if (diff >= 0 && diff < mois) buckets[mois - 1 - diff].value += valeur(c);
  });
  return buckets;
}

export interface Kpi {
  label: string;
  value: string;
  hint?: string;
  icon: string;
  trend?: number; // variation en % vs mois précédent
}

const variation = (serie: Serie[]) => {
  const n = serie.length;
  // Début de mois : on compare les deux derniers mois COMPLETS (un mois à peine entamé donnerait « -80 % » à tort)
  const decale = new Date().getDate() < 20 ? 1 : 0;
  const prev = serie[n - 2 - decale]?.value ?? 0;
  const cur = serie[n - 1 - decale]?.value ?? 0;
  return prev === 0 || cur === 0 ? undefined : Math.round(((cur - prev) / prev) * 100);
};

export interface Dashboard {
  kpis: Kpi[];
  serieTitre: string;
  serie: Serie[];
  serieUnite: string;
  repartitionTitre: string;
  repartition: { label: string; value: number }[];
  repartitionSuffix: string;
}

export function dashboardDe(s: ChaineState, p: Profil): Dashboard {
  const mine = commandesDuProfil(s, p);
  const produitDe = (c: Commande) => lotDe(s, c.lotId)?.produit.split(' ').slice(0, 3).join(' ') ?? '—';
  const top = (list: Commande[], val: (c: Commande) => number) => {
    const m = new Map<string, number>();
    list.forEach((c) => m.set(produitDe(c), (m.get(produitDe(c)) ?? 0) + val(c)));
    return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 4);
  };

  if (estVendeur(p.role)) {
    const ventes = mine.filter((c) => c.vendeurId === p.id);
    const retirees = ventes.filter((c) => c.statut === 'RETIREE');
    const serie = serieMensuelle(retirees, (c) => c.sousTotal - c.commission);
    const enAttente = ventes.filter((c) => c.statut === 'CONFIRMEE').reduce((t, c) => t + c.sousTotal, 0);
    const enVente = s.lots.filter((l) => l.vendeurId === p.id && l.disponiblesUnites > 0).length;
    return {
      kpis: [
        { label: 'Ventes encaissées', value: fcfa(retirees.reduce((t, c) => t + c.sousTotal - c.commission, 0)), icon: 'trending_up', trend: variation(serie), hint: 'net de commission' },
        { label: 'À confirmer', value: String(ventes.filter((c) => c.statut === 'DEMANDEE').length), icon: 'pending', hint: 'commandes en attente' },
        { label: 'Prêtes au retrait', value: String(ventes.filter((c) => c.statut === 'CONFIRMEE').length), icon: 'inventory', hint: `${fcfa(enAttente)} bloqués jusqu’au retrait` },
        { label: 'Produits en vente', value: String(enVente), icon: 'storefront', hint: `${retirees.length} commandes retirées` },
      ],
      serieTitre: 'Ventes mensuelles',
      serie,
      serieUnite: 'FCFA',
      repartitionTitre: 'Mes produits les plus vendus',
      repartitionSuffix: ' F',
      repartition: top(retirees, (c) => c.sousTotal),
    };
  }

  if (p.role === 'ACHETEUR') {
    const retirees = mine.filter((c) => c.statut === 'RETIREE');
    const actives = mine.filter((c) => c.statut === 'DEMANDEE' || c.statut === 'CONFIRMEE');
    const serie = serieMensuelle(retirees, (c) => c.sousTotal);
    const economie = retirees.reduce((t, c) => t + Math.round(c.sousTotal * 0.18), 0); // vs revendeurs intermédiaires (estimation)
    return {
      kpis: [
        { label: 'Achats retirés', value: fcfa(retirees.reduce((t, c) => t + c.sousTotal, 0)), icon: 'shopping_bag', trend: variation(serie), hint: `${retirees.length} commandes` },
        { label: 'Commandes en cours', value: String(actives.length), icon: 'pending', hint: 'à retirer ou à confirmer' },
        { label: 'Économie estimée', value: fcfa(economie), icon: 'savings', hint: 'vs intermédiaires (≈ 18 %)' },
        { label: 'Boutiques', value: String(new Set(mine.map((c) => c.vendeurId)).size), icon: 'storefront', hint: 'où vous avez acheté' },
      ],
      serieTitre: 'Dépenses mensuelles',
      serie,
      serieUnite: 'FCFA',
      repartitionTitre: 'Mes achats par produit',
      repartitionSuffix: ' F',
      repartition: top(retirees, (c) => c.sousTotal),
    };
  }

  // ADMIN : pilotage du réseau
  const retirees = mine.filter((c) => c.statut === 'RETIREE');
  const gmv = retirees.reduce((t, c) => t + c.sousTotal, 0);
  const commissions = retirees.reduce((t, c) => t + c.commission, 0);
  const serie = serieMensuelle(retirees, (c) => c.sousTotal);
  return {
    kpis: [
      { label: 'Volume d’affaires', value: fcfa(gmv), icon: 'trending_up', trend: variation(serie), hint: `${retirees.length} commandes retirées` },
      { label: 'Commissions E-Ndougou (3 %)', value: fcfa(commissions), icon: 'savings', hint: 'revenu de la plateforme' },
      { label: 'Boutiques ouvertes', value: String(boutiquesDe(s).length), icon: 'storefront', hint: 'sur la Vallée' },
      { label: 'Produits en vente', value: String(s.lots.filter((l) => l.disponiblesUnites > 0).length), icon: 'inventory', hint: 'disponibles maintenant' },
    ],
    serieTitre: 'Volume d’affaires mensuel',
    serie,
    serieUnite: 'FCFA',
    repartitionTitre: 'Commandes par statut',
    repartitionSuffix: '',
    repartition: (['DEMANDEE', 'CONFIRMEE', 'RETIREE'] as StatutCommande[]).map((k) => ({
      label: STATUT_META[k].label,
      value: s.commandes.filter((c) => c.statut === k).length,
    })),
  };
}

export interface Impact {
  femmesPct: number;
  jeunesPct: number;
  acteursParRole: { label: string; value: number }[];
  kgVendus: number;
  emploisEstimes: number;
  pertesEviteesKg: number;
}

/** Indicateurs d'impact (partiellement estimés à partir du modèle). */
export function impactDe(s: ChaineState): Impact {
  const acteurs = s.profils.filter((p) => p.role !== 'ADMIN');
  const renseignes = acteurs.filter((p) => p.genre);
  const femmes = renseignes.filter((p) => p.genre === 'F').length;
  const jeunes = acteurs.filter((p) => p.jeune).length;
  const kg = s.commandes.filter((c) => c.statut === 'RETIREE').reduce((t, c) => t + c.unites * (lotDe(s, c.lotId)?.kgParUnite ?? 1), 0);
  return {
    femmesPct: renseignes.length ? Math.round((femmes / renseignes.length) * 100) : 0,
    jeunesPct: acteurs.length ? Math.round((jeunes / acteurs.length) * 100) : 0,
    acteursParRole: (['VENDEUR', 'ACHETEUR'] as Role[]).map((r) => ({ label: ROLE_META[r].pluriel, value: acteurs.filter((p) => p.role === r).length })),
    kgVendus: Math.round(kg),
    emploisEstimes: Math.round(acteurs.length * 2.4),
    pertesEviteesKg: Math.round(kg * 0.12),
  };
}

/** Provenance d'un produit (lot brut d'origine jusqu'au produit fini), affichée sur son passeport. */
export function filiation(s: ChaineState, lot: Lot): Lot[] {
  const chaine: Lot[] = [lot];
  let cur: Lot | undefined = lot;
  while (cur?.parentLotId) {
    cur = lotDe(s, cur.parentLotId);
    if (cur) chaine.unshift(cur);
  }
  return chaine;
}

/** Représente un produit de la marketplace (sans annonce d'origine) sous forme d'annonce du marché. */
export function lotVersAnnonce(s: ChaineState, l: Lot): Annonce | null {
  const v = profilDe(s, l.vendeurId);
  if (!v || !estVendeur(v.role)) return null;
  const parent = l.parentLotId ? lotDe(s, l.parentLotId) : undefined;
  return {
    id: l.id,
    vendeurId: l.vendeurId,
    titre: l.titre,
    categorie: l.categorie,
    typeAnnonce: 'À VENDRE',
    negociable: true,
    description: `${v.boutique?.nom ?? nomAffiche(v)} · retrait ${v.boutique?.retrait[0]?.toLowerCase() ?? 'chez le vendeur'}${parent ? ` · fabriqué à partir de « ${parent.produit} »` : ''}.`,
    produitDetail: l.produit,
    quantite: `${l.disponiblesUnites} ${l.unite}`,
    prix: l.prixUnite,
    unitePrix: `FCFA / ${l.unite}`,
    region: 'Saint-Louis',
    commune: l.commune,
    dateDispo: 'Disponible immédiatement',
    datePublication: new Date(l.createdAt).toLocaleDateString('fr-FR'),
    imageUrl: l.image,
    vendeur: { nom: v.nom, entreprise: v.organisation, initiales: v.nom.slice(0, 2).toUpperCase(), role: ROLE_META[v.role].label, telephone: v.telephone, whatsapp: v.telephone, verifie: v.verifie },
  };
}

/** Coordonnées d'une commune, avec un léger décalage déterministe (évite l'empilement de points). */
export function coordsCommune(commune: string, graine: string): [number, number] {
  const base = COORDS[commune] ?? COORDS['Saint-Louis'];
  let h = 0;
  for (const ch of graine) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const dx = ((h % 100) / 100 - 0.5) * 0.2;
  const dy = (((h >> 8) % 100) / 100 - 0.5) * 0.2;
  return [base[0] + dx, base[1] + dy];
}

/** Prix ramené au kilo : permet de comparer un sac de 25 kg, un carton et un kilo. */
export function prixAuKg(a: Annonce): number {
  const { kg } = kgParUniteDepuis(a.unitePrix);
  return a.prix / kg;
}

/** Note moyenne d'un vendeur, calculée sur les avis laissés après retrait. */
export function noteDe(s: ChaineState, profilId: string): { moyenne: number; nb: number } {
  const avis = s.commandes.filter((c) => c.vendeurId === profilId && c.avis).map((c) => c.avis!.note);
  if (avis.length === 0) return { moyenne: 0, nb: 0 };
  return { moyenne: avis.reduce((t, n) => t + n, 0) / avis.length, nb: avis.length };
}

/** « il y a 2 h », « hier », « le 3 oct. » : repères de temps lisibles. */
export function depuis(iso: string, maintenant = Date.now()): string {
  const min = Math.round((maintenant - new Date(iso).getTime()) / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  if (min < 60 * 24) return `il y a ${Math.round(min / 60)} h`;
  if (min < 60 * 48) return 'hier';
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: min > 60 * 24 * 300 ? 'numeric' : undefined });
}
