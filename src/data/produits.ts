import { sql } from '@/lib/db';

export type CategorieProduit =
  | 'Récoltes de la Vallée'
  | 'Semences certifiées'
  | 'Stockage & Logistique'
  | 'Produits transformés';

export interface Produit {
  id: string;
  nom: string;
  categorie: CategorieProduit;
  /** Prix indicatif en FCFA */
  prix: number;
  unite: string;
  description: string;
  image: string;
  disponible: boolean;
}

export const CATEGORIES: CategorieProduit[] = [
  'Récoltes de la Vallée',
  'Semences certifiées',
  'Stockage & Logistique',
  'Produits transformés',
];

const LOCAL_PRODUITS: Produit[] = [
  {
    id: 'prod-01',
    nom: 'Oignon Violet de Galmi (Podor)',
    categorie: 'Récoltes de la Vallée',
    prix: 390,
    unite: 'kg (minimum 1 Tonne)',
    description: 'Oignon local ferme, gros calibre, séché sous abri et stocké en chambre froide solaire à Ross Béthio. Excellente conservation.',
    image: '/produits/aubergine.jpg',
    disponible: true,
  },
  {
    id: 'prod-02',
    nom: 'Riz Blanc Parfumé du Walo (Sahel 108)',
    categorie: 'Récoltes de la Vallée',
    prix: 350,
    unite: 'kg (sac de 50 kg)',
    description: 'Riz de la Vallée du Fleuve, 100% brisures ou grains entiers usinés à Dagana. Goût authentique et cuisson parfaite.',
    image: '/produits/mangue.jpg',
    disponible: true,
  },
  {
    id: 'prod-03',
    nom: 'Tomates Fraîches de Plein Champ (Roma)',
    categorie: 'Récoltes de la Vallée',
    prix: 340,
    unite: 'kg (cagette de 25 kg)',
    description: 'Tomates fraîches de plein champ cultivées à Dagana et Richard-Toll. Idéales pour grossistes, restaurants et unités de concentré.',
    image: '/produits/tomates.jpg',
    disponible: true,
  },
  {
    id: 'prod-04',
    nom: 'Patate Douce Bio à Chair Orange (Rao)',
    categorie: 'Récoltes de la Vallée',
    prix: 300,
    unite: 'kg (sac de 50 kg)',
    description: 'Variété enrichie en vitamine A, cultivée dans les sols sableux de Gandiol/Rao. Texture fondante et saveur douce.',
    image: '/produits/aubergine.jpg',
    disponible: true,
  },
  {
    id: 'prod-05',
    nom: 'Semences Certifiées Riz Sahel 108',
    categorie: 'Semences certifiées',
    prix: 14000,
    unite: 'sac de 25 kg',
    description: 'Semences sélectionnées et certifiées par l’ISRA/SAED pour la campagne de contre-saison et d’hivernage dans la Vallée.',
    image: '/produits/mangue.jpg',
    disponible: true,
  },
  {
    id: 'prod-06',
    nom: 'Semences Oignon Violet de Galmi',
    categorie: 'Semences certifiées',
    prix: 12500,
    unite: 'boîte de 100 g',
    description: 'Semences à fort taux de germination, adaptées aux fortes chaleurs et produisant des bulbes bien serrés pour la conservation.',
    image: '/produits/mangue.jpg',
    disponible: true,
  },
  {
    id: 'prod-07',
    nom: 'Réservation Espace Chambre Froide Solaire',
    categorie: 'Stockage & Logistique',
    prix: 15,
    unite: 'kg / mois',
    description: 'Espace sécurisé à température et hygrométrie contrôlées (Hub Ross Béthio ou Dagana). Évite les pertes et permet de vendre au meilleur prix.',
    image: '/produits/aubergine.jpg',
    disponible: true,
  },
  {
    id: 'prod-08',
    nom: 'Pack Traçabilité QR Code Certifié',
    categorie: 'Stockage & Logistique',
    prix: 5000,
    unite: 'lot de 500 étiquettes',
    description: 'Étiquettes QR code connectées à la plateforme E-Ndougou. Permet à vos clients de vérifier l’origine et la fraîcheur du lot.',
    image: '/produits/carottes.jpg',
    disponible: true,
  },
];

export async function getProduits(): Promise<Produit[]> {
  try {
    if (process.env.NEON_DATABASE_URL) {
      const rows = await sql<Produit>`
        select id, nom, categorie, prix, unite, description, image, disponible
        from produits
        order by position asc
      `;
      if (rows && rows.length > 0) return rows;
    }
  } catch {
    console.warn("Neon DB non disponible, utilisation du catalogue local E-Ndougou.");
  }
  return LOCAL_PRODUITS;
}

export async function getProduit(id: string): Promise<Produit | undefined> {
  try {
    if (process.env.NEON_DATABASE_URL) {
      const rows = await sql<Produit>`
        select id, nom, categorie, prix, unite, description, image, disponible
        from produits
        where id = ${id}
      `;
      if (rows && rows.length > 0) return rows[0];
    }
  } catch {
    console.warn("Neon DB non disponible, recherche locale.");
  }
  return LOCAL_PRODUITS.find((p) => p.id === id);
}

export const formatPrix = (prix: number) =>
  `${prix.toLocaleString('fr-FR').replace(/ /g, ' ')} FCFA`;
