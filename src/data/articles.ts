import { sql } from '@/lib/db';

export interface ArticleSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export type CategorieArticle =
  | 'Fiche technique'
  | 'Fertilisation'
  | 'Protection des cultures'
  | 'Innovation';

export const ARTICLE_CATEGORIES: CategorieArticle[] = [
  'Fiche technique',
  'Fertilisation',
  'Protection des cultures',
  'Innovation',
];

export interface Article {
  slug: string;
  titre: string;
  categorie: CategorieArticle;
  icon: string;
  date: string; // ISO
  resume: string;
  sections: ArticleSection[];
}

interface ArticleRow {
  slug: string;
  titre: string;
  categorie: Article['categorie'];
  icon: string;
  date: string | Date;
  resume: string;
  contenu: ArticleSection[] | string;
}

function toArticle(row: ArticleRow): Article {
  return {
    slug: row.slug,
    titre: row.titre,
    categorie: row.categorie,
    icon: row.icon,
    date: row.date instanceof Date ? row.date.toISOString().slice(0, 10) : String(row.date),
    resume: row.resume,
    sections: typeof row.contenu === 'string' ? JSON.parse(row.contenu) : row.contenu,
  };
}

const LOCAL_ARTICLES: Article[] = [
  {
    slug: 'chambre-froide-solaire-walo',
    titre: 'Comment le froid solaire élimine 35% de pertes post-récolte dans le Walo',
    categorie: 'Innovation',
    icon: 'science',
    resume: 'Le stockage frigorifique mutualisé à Ross Béthio et Dagana permet aux producteurs de conserver oignons et tomates jusqu’à 6 mois.',
    sections: [
      {
        heading: 'Le fléau des pertes post-récolte dans la Vallée',
        paragraphs: [
          'Chaque année, entre mars et mai, les producteurs de la Vallée du Fleuve récoltent des dizaines de milliers de tonnes d’oignons et de tomates en même temps. Sans infrastructure de stockage adaptée, le marché s’effondre et jusqu’à 40% de la production pourrit au bord des parcelles.',
          'E-Ndougou apporte une solution concrète : la mise en réseau de chambres froides solaires mutualisées où chaque producteur peut réserver un espace ventilé à température régulée (10-12°C).'
        ]
      },
      {
        heading: 'Les résultats mesurés sur le terrain',
        list: [
          'Conservation de l’oignon prolongée jusqu’à 6 mois sans perte de calibre',
          'Vente différée en période de soudure quand les cours dépassent 600 FCFA/kg',
          'Alimentation 100% solaire avec relais batterie pour un coût d’exploitation minime',
          'Traçabilité par lot scannable à l’entrée et à la sortie de la chambre froide'
        ]
      }
    ],
    date: '2026-09-25'
  },
  {
    slug: 'tracabilite-qr-code-agricole',
    titre: 'Traçabilité par QR code : pourquoi les grossistes de Sor et Dakar l’exigent',
    categorie: 'Fiche technique',
    icon: 'verified',
    resume: 'En scannant un QR code sur une cagette de tomates ou un sac de riz, acheteurs et consommateurs découvrent l’origine exacte et la fraîcheur garantie.',
    sections: [
      {
        heading: 'La fin de l’opacité dans la chaîne agricole',
        paragraphs: [
          'Pendant des décennies, le consommateur saint-louisien ou dakarois achetait son oignon ou son riz sans savoir s’il provenait de Dagana ou d’une importation asiatique reconditionnée. Avec le passeport numérique de E-Ndougou, chaque lot est étiqueté à la récolte.',
          'Le scan du code affiche instantanément le nom du GIE producteur, la parcelle GPS, la date de récolte et le contrôle qualité conforme.'
        ]
      }
    ],
    date: '2026-09-18'
  }
];

export async function getArticles(): Promise<Article[]> {
  try {
    if (process.env.NEON_DATABASE_URL) {
      const rows = await sql<ArticleRow>`
        select slug, titre, categorie, icon, date, resume, contenu
        from articles
        where publie = true
        order by date desc
      `;
      if (rows && rows.length > 0) return rows.map(toArticle);
    }
  } catch {
    console.warn("Neon DB non disponible, utilisation des articles locaux.");
  }
  return LOCAL_ARTICLES;
}

export async function getArticle(slug: string): Promise<Article | undefined> {
  try {
    if (process.env.NEON_DATABASE_URL) {
      const rows = await sql<ArticleRow>`
        select slug, titre, categorie, icon, date, resume, contenu
        from articles
        where publie = true and slug = ${slug}
      `;
      if (rows && rows[0]) return toArticle(rows[0]);
    }
  } catch {
    console.warn("Neon DB non disponible, recherche locale.");
  }
  return LOCAL_ARTICLES.find((a) => a.slug === slug);
}

export type { ArticleRow };
export { toArticle };
