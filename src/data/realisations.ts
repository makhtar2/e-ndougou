import { sql } from '@/lib/db';

export interface Realisation {
  id: number;
  titre: string;
  culture: string;
  surface: string;
  technique: string;
  resultats: string;
  description: string;
  image: string;
  icon: string;
}

const LOCAL_REALISATIONS: Realisation[] = [
  {
    id: 1,
    titre: 'Chambre Froide Solaire Pilote de Ross Béthio',
    culture: 'Conservation Oignon & Maraîchage',
    surface: 'Hub 180 Tonnes',
    technique: 'Énergie solaire hybride, température stabilisée à 12°C, ventilation continue',
    resultats: 'Zéro pourrissement sur 4 mois, valeur de vente majorée de +40%',
    description: 'Mise en place de la première chambre froide connectée pour le GIE Bokk Jom. Les récoltes d’oignons de Dagana et Podor sont stockées au frais en attendant la hausse des cours au Marché Sor.',
    image: '/produits/aubergine.jpg',
    icon: 'science',
  },
  {
    id: 2,
    titre: 'Usinage et Traçabilité du Riz à Dagana',
    culture: 'Riz Sahel 108',
    surface: '80 Hectares suivis',
    technique: 'Lotage par QR code, contrôle du taux d’humidité < 14%, ensachage certifié',
    resultats: '45 Tonnes vendues directement aux commerçants de Sor et Dakar',
    description: 'Numérisation de la filière riz pour l’Union des Rizeries du Walo. Chaque sac porte un QR code certifiant l’origine et la pureté variétale, éliminant les fraudes de mélange.',
    image: '/produits/mangue.jpg',
    icon: 'grass',
  },
  {
    id: 3,
    titre: 'Sauvegarde de 25 Tonnes de Tomates à Podor',
    culture: 'Tomate industrielle Roma',
    surface: '15 Hectares groupés',
    technique: 'Alerte marché en temps réel, enlèvement sous 24h par camions ventilés',
    resultats: 'Écoulement total du lot en 48h sans bradage',
    description: 'Grâce au module Bourse des Prix, les productrices de Podor ont été averties d’une forte demande au Marché Sor et ont pu sécuriser leur vente avant surmaturation.',
    image: '/produits/tomates.jpg',
    icon: 'agriculture',
  },
  {
    id: 4,
    titre: 'Approvisionnement Court des Hôtels de l’Île de Saint-Louis',
    culture: 'Légumes frais & Fruits',
    surface: 'Circuit court direct',
    technique: 'Commande groupée WhatsApp, livraison matinale sur l’Île',
    resultats: '12 établissements hôteliers et restaurants approvisionnés en direct',
    description: 'Connexion directe entre les maraîchers de Rao / Gandiol et les grands restaurants de Saint-Louis. Produits ultra-frais du matin, facturation transparente et zéro intermédiaire.',
    image: '/produits/carottes.jpg',
    icon: 'handshake',
  },
];

export async function getRealisations(): Promise<Realisation[]> {
  try {
    if (process.env.NEON_DATABASE_URL) {
      const rows = await sql<Realisation>`
        select id, titre, culture, surface, technique, resultats, description, image, icon
        from realisations
        order by position asc
      `;
      if (rows && rows.length > 0) return rows;
    }
  } catch {
    console.warn("Neon DB non disponible, utilisation des réalisations locales E-Ndougou.");
  }
  return LOCAL_REALISATIONS;
}
