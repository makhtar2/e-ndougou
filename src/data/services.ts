export interface Service {
  id: string;
  icon: string;
  title: string;
  intro: string;
  items: string[];
}

export const SERVICES: Service[] = [
  {
    id: 'bourse-prix',
    icon: 'trending_up',
    title: 'Bourse des Prix en Direct',
    intro:
      "L'accès à l'information de marché en temps réel pour tous les producteurs du Walo. Nous publions chaque matin les cours réels bord champ, au Marché Sor de Saint-Louis et à Dakar pour éliminer la spéculation.",
    items: [
      'Cotations quotidiennes sur l’oignon, le riz, la tomate et le maraîchage',
      'Alertes SMS et WhatsApp pour les coopératives et GIE',
      'Comparatif des marges et tendances d’évolution des cours',
      'Aide à la décision sur la date idéale de mise en vente',
    ],
  },
  {
    id: 'stockage-frigorifique',
    icon: 'ac_unit',
    title: 'Stockage & Chambres Froides 4.0',
    intro:
      "La conservation intelligente pour stopper les 35 % de pertes post-récolte. Nous connectons les récoltes aux chambres froides solaires et entrepôts mutualisés de la Vallée.",
    items: [
      'Réservation en ligne d’espaces de stockage frigorifique (Ross Béthio, Dagana)',
      'Suivi de la température et du taux d’humidité en temps réel',
      'Prolongation de la durée de vie des récoltes (jusqu’à 6 mois pour l’oignon)',
      'Écoulement échelonné au moment où les prix de marché sont au plus haut',
    ],
  },
  {
    id: 'centrale-achat-b2b',
    icon: 'warehouse',
    title: 'Centrale d’Achat B2B',
    intro:
      "Le pont numérique direct entre les producteurs de la Vallée et les gros acheteurs : grossistes du Marché Sor, centrales d'achat de Dakar, rizeries et hôtels-restaurants de Saint-Louis.",
    items: [
      'Mise en relation directe sans intermédiaire prédateur',
      'Contrats d’approvisionnement sécurisés avec bordereaux de commande',
      'Paiement sécurisé versé au retrait (Wave, Orange Money, virement)',
      'Commandes groupées pour les gros volumes',
    ],
  },
  {
    id: 'tracabilite-qr',
    icon: 'qr_code_scanner',
    title: 'Traçabilité & Passeport QR Code',
    intro:
      "La garantie d'origine et de qualité de la graine à l'assiette. Chaque cagette ou sac de récolte porte un passeport numérique scannable par l'acheteur final.",
    items: [
      'Identification de la parcelle, du producteur et de la date de récolte',
      'Historique du conditionnement et du stockage',
      'Valorisation du terroir du Walo face aux produits d’importation',
      'Création d’un lien de confiance direct entre le producteur et le consommateur',
    ],
  },
  {
    id: 'boutique-en-ligne',
    icon: 'storefront',
    title: 'Votre boutique en ligne, clé en main',
    intro:
      "Chaque vendeur de la Vallée a sa propre boutique E-Ndougou : un lien à partager sur WhatsApp, une affiche avec QR code à coller, et des clients qui viennent retirer leur commande.",
    items: [
      'Boutique créée automatiquement à l’inscription, sans rien configurer',
      'Ajout d’un produit en 4 gestes, ou à la voix avec WALIA',
      'Lien et affiche QR à imprimer pour le marché ou la boutique',
      'Paiement Wave / Orange Money bloqué, versé au retrait de la commande',
    ],
  },
];
