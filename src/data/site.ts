/** Coordonnées et informations générales du site E-Ndougou. */
export const SITE = {
  name: "E-Ndougou",
  shortName: "ENdougou",
  slogan: "Le marché en ligne des produits du champ et de la pêche",
  description:
    "Le marché en direct des producteurs et des pêcheurs de Saint-Louis et du fleuve. Trouvez, contactez et achetez directement vos produits locaux et votre poisson frais, sans intermédiaire.",
  // Adresse publique : variable d'environnement, sinon le domaine Vercel du projet
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://e-ndougou.vercel.app"),

  founder: "Amina",

  // Numéro de contact de la centrale
  whatsappNumber: "221777539044",
  phoneDisplay: "+221 77 753 90 44",
  email: "contact@e-ndougou.sn",
  location: "Marché Sor & Ross Béthio, Saint-Louis, Sénégal",
} as const;

/** Lien WhatsApp direct, avec message pré-rempli optionnel. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
