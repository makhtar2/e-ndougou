/**
 * Produits courants de la Vallée : l'agriculteur choisit une image au lieu de taper.
 * Les prix indiqués sont des repères de départ (fourchette observée au marché Sor), modifiables par le vendeur.
 */
import type { Annonce } from '@/data/annonces';

export type Famille = 'AGRICOLE' | 'TRANSFORME' | 'PECHE';

export interface ProduitType {
  cle: string;
  nom: string;
  /** Mots qui permettent à WALIA de reconnaître le produit (wolof et français). */
  mots: string[];
  categorie: Annonce['categorie'];
  /** Produit de la terre, produit transformé ou produit de la pêche : c'est le produit qui est classé, jamais le vendeur. */
  famille: Famille;
  /** Pastille de sous-filtre dans le marché. */
  groupe: string;
  unite: string;
  /** Prix conseillé pour l'unité par défaut (FCFA). */
  prix: number;
  /** Quantités proposées en un toucher. */
  quantites: number[];
  /** Fourchette de prix vraisemblable, pour alerter sur une faute de frappe. */
  min: number;
  max: number;
}

export const PRODUITS_TYPES: ProduitType[] = [
  { cle: 'oignon', nom: 'Oignon', mots: ['oignon', 'oignons', 'soble', 'soblé', 'galmi'], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Légumes', unite: 'sac 25 kg', prix: 12500, quantites: [10, 25, 50, 100], min: 6000, max: 25000 },
  { cle: 'riz', nom: 'Riz', mots: ['riz', 'ceeb', 'cééb', 'paddy', 'sahel'], categorie: 'CÉRÉALES', famille: 'AGRICOLE', groupe: 'Céréales', unite: 'sac 50 kg', prix: 18500, quantites: [10, 25, 50, 100], min: 9000, max: 30000 },
  { cle: 'tomate', nom: 'Tomates', mots: ['tomate', 'tomates', 'tamaate'], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Légumes', unite: 'kg', prix: 350, quantites: [50, 100, 250, 500], min: 150, max: 900 },
  { cle: 'piment', nom: 'Piment', mots: ['piment', 'kaani', 'kani'], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Légumes', unite: 'kg', prix: 750, quantites: [10, 25, 50, 100], min: 300, max: 2000 },
  { cle: 'patate', nom: 'Patate douce', mots: ['patate', 'patates', 'pataat'], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Légumes', unite: 'kg', prix: 280, quantites: [50, 100, 250, 500], min: 120, max: 700 },
  { cle: 'carotte', nom: 'Carottes', mots: ['carotte', 'carottes', 'karot'], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Légumes', unite: 'kg', prix: 390, quantites: [50, 100, 250, 500], min: 150, max: 900 },
  { cle: 'gombo', nom: 'Gombo', mots: ['gombo', 'kandja'], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Légumes', unite: 'kg', prix: 1200, quantites: [10, 25, 50, 100], min: 500, max: 2500 },
  { cle: 'mangue', nom: 'Mangues', mots: ['mangue', 'mangues', 'mango'], categorie: 'FRUITS', famille: 'AGRICOLE', groupe: 'Fruits', unite: 'kg', prix: 650, quantites: [50, 100, 250, 500], min: 250, max: 1500 },
  { cle: 'citron', nom: 'Citrons', mots: ['citron', 'citrons', 'limoñ'], categorie: 'FRUITS', famille: 'AGRICOLE', groupe: 'Fruits', unite: 'kg', prix: 900, quantites: [10, 25, 50, 100], min: 400, max: 2000 },
  { cle: 'farine', nom: 'Farine de mil', mots: ['farine', 'mil', 'sunguf'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Céréales transformées', unite: 'sac 5 kg', prix: 2800, quantites: [20, 50, 100, 200], min: 1200, max: 6000 },
  { cle: 'huile', nom: 'Huile d’arachide', mots: ['huile', 'diw', 'arachide'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Huiles et jus', unite: 'bidon 5 L', prix: 6500, quantites: [10, 25, 50, 100], min: 3000, max: 14000 },
  { cle: 'thiere', nom: 'Thiéré', mots: ['thiéré', 'thiere', 'cere', 'cèrè'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Céréales transformées', unite: 'sac 5 kg', prix: 3500, quantites: [10, 25, 50, 100], min: 1500, max: 9000 },
  { cle: 'couscous', nom: 'Couscous de mil', mots: ['couscous', 'laax', 'lakh'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Céréales transformées', unite: 'sac 5 kg', prix: 3200, quantites: [10, 25, 50, 100], min: 1500, max: 9000 },
  { cle: 'confiture', nom: 'Confiture de tomate', mots: ['confiture', 'confitures'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Confitures et sauces', unite: 'pot 500 g', prix: 1500, quantites: [20, 50, 100, 200], min: 500, max: 5000 },
  { cle: 'concentre', nom: 'Concentré de tomate', mots: ['concentré', 'concentre', 'sauce tomate'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Confitures et sauces', unite: 'boîte 400 g', prix: 900, quantites: [20, 50, 100, 200], min: 300, max: 3000 },
  { cle: 'bissap', nom: 'Jus de bissap', mots: ['bissap', 'jus', 'bouye', 'gingembre'], categorie: 'TRANSFORMÉS', famille: 'TRANSFORME', groupe: 'Huiles et jus', unite: 'bouteille 1 L', prix: 1000, quantites: [20, 50, 100, 200], min: 300, max: 4000 },
  // ─── Pêche : poisson frais débarqué (Guet Ndar, Hydrobase, fleuve) ───
  { cle: 'thiof', nom: 'Thiof', mots: ['thiof', 'tiof', 'mérou', 'merou'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Poissons nobles', unite: 'kg', prix: 5500, quantites: [5, 10, 25, 50], min: 2500, max: 12000 },
  { cle: 'capitaine', nom: 'Capitaine', mots: ['capitaine', 'kapitaan'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Poissons nobles', unite: 'kg', prix: 4000, quantites: [5, 10, 25, 50], min: 2000, max: 9000 },
  { cle: 'dorade', nom: 'Dorade', mots: ['dorade', 'daurade', 'wass'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Poissons nobles', unite: 'kg', prix: 3500, quantites: [5, 10, 25, 50], min: 1500, max: 8000 },
  { cle: 'sompat', nom: 'Sompat', mots: ['sompat', 'sompate', 'grondeur'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Poissons nobles', unite: 'kg', prix: 2500, quantites: [5, 10, 25, 50], min: 1000, max: 6000 },
  { cle: 'yaboy', nom: 'Yaboy (sardinelle)', mots: ['yaboy', 'yaaboy', 'sardinelle', 'sardine'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Petits pélagiques', unite: 'caisse 25 kg', prix: 9000, quantites: [5, 10, 25, 50], min: 3000, max: 25000 },
  { cle: 'chinchard', nom: 'Chinchard', mots: ['chinchard', 'diay', 'saureul'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Petits pélagiques', unite: 'caisse 25 kg', prix: 15000, quantites: [5, 10, 25, 50], min: 6000, max: 35000 },
  { cle: 'maquereau', nom: 'Maquereau', mots: ['maquereau', 'makro'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Petits pélagiques', unite: 'caisse 25 kg', prix: 17500, quantites: [5, 10, 25, 50], min: 7000, max: 40000 },
  { cle: 'tilapia', nom: 'Tilapia du fleuve', mots: ['tilapia', 'carpe', 'wakhande'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Poissons du fleuve', unite: 'kg', prix: 1800, quantites: [5, 10, 25, 50], min: 800, max: 4500 },
  { cle: 'silure', nom: 'Silure', mots: ['silure', 'yess', 'clarias'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Poissons du fleuve', unite: 'kg', prix: 2000, quantites: [5, 10, 25, 50], min: 900, max: 5000 },
  { cle: 'crevette', nom: 'Crevettes', mots: ['crevette', 'crevettes', 'sipaañ'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Fruits de mer', unite: 'kg', prix: 6000, quantites: [5, 10, 25, 50], min: 2500, max: 15000 },
  { cle: 'poulpe', nom: 'Poulpe', mots: ['poulpe', 'pieuvre', 'yaranka'], categorie: 'POISSONS', famille: 'PECHE', groupe: 'Fruits de mer', unite: 'kg', prix: 3500, quantites: [5, 10, 25, 50], min: 1500, max: 9000 },
  { cle: 'autre', nom: 'Autre produit', mots: [], categorie: 'LÉGUMES', famille: 'AGRICOLE', groupe: 'Autres', unite: 'kg', prix: 500, quantites: [10, 25, 50, 100], min: 50, max: 1_000_000 },
];

export const produitType = (cle: string) => PRODUITS_TYPES.find((p) => p.cle === cle) ?? PRODUITS_TYPES[PRODUITS_TYPES.length - 1];

/** Retrouve un produit du catalogue dans une phrase (« 50 sacs d'oignon à Podor »). */
export function produitDansTexte(texte: string): ProduitType | undefined {
  const t = texte.toLowerCase();
  // Les produits transformés d'abord : « confiture de tomate » doit rester une confiture, pas une tomate
  const trouve = (p: ProduitType) => p.mots.some((m) => t.includes(m));
  return PRODUITS_TYPES.find((p) => p.famille === 'TRANSFORME' && trouve(p)) ?? PRODUITS_TYPES.find(trouve);
}

export const FAMILLES: { key: Famille; label: string }[] = [
  { key: 'PECHE', label: 'Poissons' },
  { key: 'AGRICOLE', label: 'Du champ' },
  { key: 'TRANSFORME', label: 'Transformés' },
];

/** Famille et groupe d'un produit, d'après son nom puis sa catégorie. */
export function familleDe(produit: string, categorie: Annonce['categorie']): { famille: Famille; groupe: string } {
  const t = produitDansTexte(produit);
  if (t) return { famille: t.famille, groupe: t.groupe };
  if (categorie === 'TRANSFORMÉS') return { famille: 'TRANSFORME', groupe: 'Autres transformés' };
  if (categorie === 'POISSONS') return { famille: 'PECHE', groupe: 'Autres poissons' };
  return { famille: 'AGRICOLE', groupe: categorie === 'CÉRÉALES' ? 'Céréales' : categorie === 'FRUITS' ? 'Fruits' : 'Légumes' };
}
