import { MARKET_PRICES } from '@/data/mockData';

export type VoiceIntent =
  | 'VENDRE_RECOLTE'
  | 'PRIX_MARCHE'
  | 'METEO_CONSEIL'
  | 'CONSEIL_AGRO'
  | 'INCONNU';

export interface VoiceActionResult {
  intent: VoiceIntent;
  lang: 'fr' | 'wo';
  query: string;
  speechReply: {
    wolof: string;
    french: string;
    phoneticForTts: string; // Phonétiquement adapté pour une synthèse vocale limpide
  };
  harvestData?: {
    id: string;
    titre: string;
    produit: string;
    variete: string;
    categorie: 'LÉGUMES' | 'CÉRÉALES' | 'FRUITS';
    quantite: string;
    prixUnitaire: number;
    unitePrix: string;
    commune: string;
    imageUrl: string;
    vendeurNom: string;
    telephone: string;
  };
  marketData?: {
    produit: string;
    prixChamp: number;
    prixSor: number;
    prixDakar: number;
    unit: string;
    tendance: 'up' | 'down' | 'stable';
    conseil: string;
  };
  weatherData?: {
    lieu: string;
    temperature: number;
    condition: string;
    vent: string;
    conseilIrrigation: string;
  };
  adviceData?: {
    titre: string;
    conseil: string;
    actionRecommandee: string;
  };
}

// Dictionnaire des produits reconnus
const PRODUITS_MAPPING = [
  {
    names: ['oignon', 'oignons', 'soble', 'soblé', 'galmi', 'violet'],
    produit: 'Oignon Violet',
    variete: 'Violet de Galmi',
    categorie: 'LÉGUMES' as const,
    imageUrl: '/produits/aubergine.jpg',
    defaultPrixKg: 380,
    defaultPrixSac: 12500,
    marketId: 'p1',
  },
  {
    names: ['riz', 'ceeb', 'cééb', 'paddy', 'sahel', '108'],
    produit: 'Riz de la Vallée',
    variete: 'Sahel 108 usiné',
    categorie: 'CÉRÉALES' as const,
    imageUrl: '/produits/mangue.jpg',
    defaultPrixKg: 195,
    defaultPrixSac: 18500,
    marketId: 'p2',
  },
  {
    names: ['tomate', 'tomates', 'tamaate', 'roma'],
    produit: 'Tomate Roma',
    variete: 'Roma de Dagana',
    categorie: 'LÉGUMES' as const,
    imageUrl: '/produits/tomates.jpg',
    defaultPrixKg: 320,
    defaultPrixSac: 9500,
    marketId: 'p3',
  },
  {
    names: ['patate', 'patates', 'pataat', 'patate douce'],
    produit: 'Patate Douce',
    variete: 'Chair orange de Rao',
    categorie: 'LÉGUMES' as const,
    imageUrl: '/produits/aubergine.jpg',
    defaultPrixKg: 280,
    defaultPrixSac: 8500,
    marketId: 'p4',
  },
  {
    names: ['carotte', 'carottes', 'kaerot', 'karot'],
    produit: 'Carotte Fraîche',
    variete: 'Carotte de Dagana',
    categorie: 'LÉGUMES' as const,
    imageUrl: '/produits/carottes.jpg',
    defaultPrixKg: 390,
    defaultPrixSac: 11000,
    marketId: 'p5',
  },
  {
    names: ['piment', 'kaani', 'kani', 'tioukoli'],
    produit: 'Piment Tioukoli',
    variete: 'Piment fort du Walo',
    categorie: 'LÉGUMES' as const,
    imageUrl: '/produits/tomates.jpg',
    defaultPrixKg: 750,
    defaultPrixSac: 15000,
    marketId: 'p6',
  },
];

// Communes reconnues de la Vallée
const COMMUNES_LIST = [
  { names: ['podor', 'podoor'], val: 'Podor' },
  { names: ['ross bethio', 'ross béthio', 'ross-béthio', 'ross'], val: 'Ross-Béthio' },
  { names: ['dagana'], val: 'Dagana' },
  { names: ['diama'], val: 'Diama' },
  { names: ['rao', 'gandiol'], val: 'Rao / Gandiol' },
  { names: ['guet ndar', 'get ndar', 'hydrobase'], val: 'Guet Ndar' },
  { names: ['saint-louis', 'saint louis', 'ndar', 'sor'], val: 'Saint-Louis (Sor)' },
];

/**
 * Moteur de traitement du langage naturel agricole (Français & Wolof)
 * Conçu pour fonctionner 100% côté client sans latence réseau pour le hackathon.
 */
export function processVoiceQuery(queryText: string): VoiceActionResult {
  const text = queryText.toLowerCase().trim();

  // 1. Détection de la langue dominante
  const wolofKeywords = [
    'dama', 'bëgg', 'beugue', 'beug', 'jaay', 'amna', 'niata', 'ñata', 'tay',
    'soble', 'ceeb', 'ndox', 'taw', 'ndar', 'tool', 'yobkat', 'sacu', 'tonni',
    'ci', 'ak', 'bi', 'gi', 'mi', 'laa', 'koy'
  ];
  const isWolof = wolofKeywords.some((w) => text.includes(w));
  const lang: 'fr' | 'wo' = isWolof ? 'wo' : 'fr';

  // 2. Détection de l'intention
  // A. Vente de récolte
  const isSelling =
    text.includes('jaay') ||
    text.includes('vendre') ||
    text.includes('déclare') ||
    text.includes('declarer') ||
    text.includes('recolte') ||
    text.includes('récolte') ||
    text.includes('disponible') ||
    text.includes('amna') ||
    text.includes('j\'ai') ||
    text.includes('jai');

  // B. Prix du marché
  const isMarketPrice =
    text.includes('prix') ||
    text.includes('combien') ||
    text.includes('niata') ||
    text.includes('ñata') ||
    text.includes('cours') ||
    text.includes('bourse') ||
    text.includes('tarif');

  // C. Météo et irrigation
  const isWeather =
    text.includes('météo') ||
    text.includes('meteo') ||
    text.includes('pluie') ||
    text.includes('taw') ||
    text.includes('ndox') ||
    text.includes('arrosage') ||
    text.includes('irriguer') ||
    text.includes('irrigation') ||
    text.includes('chaleur') ||
    text.includes('tangor');

  // D. Conseil agronomique / maladie
  const isAdvice =
    text.includes('maladie') ||
    text.includes('feuille') ||
    text.includes('jaune') ||
    text.includes('traiter') ||
    text.includes('traitement') ||
    text.includes('engrais') ||
    text.includes('pourri') ||
    text.includes('stockage') ||
    text.includes('conseil') ||
    text.includes('xob') ||
    text.includes('xobi') ||
    text.includes('yoo') ||
    text.includes('moxñ') ||
    text.includes('moxn') ||
    text.includes('garab') ||
    text.includes('garap') ||
    text.includes('parasite');

  // 3. Extraction du produit
  const matchedProduct = PRODUITS_MAPPING.find((p) =>
    p.names.some((name) => text.includes(name))
  ) || PRODUITS_MAPPING[0]; // fallback oignon

  // 4. Extraction de la commune
  const matchedCommune = COMMUNES_LIST.find((c) =>
    c.names.some((name) => text.includes(name))
  )?.val || 'Ross-Béthio';

  // 5. Extraction de la quantité (ex: "50 sacs", "3 tonnes", "10 t")
  let quantiteStr = '50 sacs';
  const sacMatch = text.match(/(\d+)\s*(sac|sacs|saaku|saak)/);
  const tonneMatch = text.match(/(\d+)\s*(tonne|tonnes|tonni|t)/);
  const kgMatch = text.match(/(\d+)\s*(kg|kilos|kilo)/);

  if (sacMatch) {
    quantiteStr = `${sacMatch[1]} sacs (env. ${Number(sacMatch[1]) * 25} kg)`;
  } else if (tonneMatch) {
    quantiteStr = `${tonneMatch[1]} Tonnes (${Number(tonneMatch[1]) * 40} sacs)`;
  } else if (kgMatch) {
    quantiteStr = `${kgMatch[1]} kg`;
  }

  // 6. Extraction du prix
  let prixVal = matchedProduct.defaultPrixSac;
  const prixMatch = text.match(/(\d{3,6})\s*(f|fcfa|franc|francs)?/);
  if (prixMatch && Number(prixMatch[1]) > 50) {
    prixVal = Number(prixMatch[1]);
  }

  // ─────────────────────────────────────────────────────────────
  // ROUTAGE PAR INTENTION
  // ─────────────────────────────────────────────────────────────

  // CAS 1 : Vente de récolte (Déclaration express)
  if (isSelling || (!isMarketPrice && !isWeather && !isAdvice && text.length > 5)) {
    const isSac = quantiteStr.includes('sac');
    const unitePrix = isSac ? 'FCFA / sac' : quantiteStr.includes('Tonne') ? 'FCFA / Tonne' : 'FCFA / kg';

    const speechWolof = `Jerejef ! Sa njaayum ${quantiteStr} ${matchedProduct.produit} ci ${matchedCommune} pare na. Pri bi mooy ${prixVal.toLocaleString()} FCFA. Bësal bouton vert bi ngir dëggal ko !`;
    const speechFrench = `Parfait ! Votre récolte de ${quantiteStr} de ${matchedProduct.produit} à ${matchedCommune} au prix de ${prixVal.toLocaleString()} FCFA est prête. Cliquez sur Valider pour la publier sur le marché.`;
    const phoneticTts = isWolof
      ? `Diereudieuf. Sa njaayou ${quantiteStr} ${matchedProduct.produit} ci ${matchedCommune} pare na. Bésal bouton vert bi ngir deugal ko.`
      : speechFrench;

    return {
      intent: 'VENDRE_RECOLTE',
      lang,
      query: queryText,
      speechReply: {
        wolof: speechWolof,
        french: speechFrench,
        phoneticForTts: phoneticTts,
      },
      harvestData: {
        id: `recolte-${Date.now()}`,
        titre: `${matchedProduct.produit} - Récolte fraîche du Walo`,
        produit: matchedProduct.produit,
        variete: matchedProduct.variete,
        categorie: matchedProduct.categorie,
        quantite: quantiteStr,
        prixUnitaire: prixVal,
        unitePrix,
        commune: matchedCommune,
        imageUrl: matchedProduct.imageUrl,
        vendeurNom: 'Mamadou Ba (Producteur)',
        telephone: '77 612 60 19',
      },
    };
  }

  // CAS 2 : Consultation des prix du marché (Bouclier Bana-Bana)
  if (isMarketPrice) {
    const marketItem = MARKET_PRICES.find((m) => m.id === matchedProduct.marketId) || MARKET_PRICES[0];
    const prixChampSac = marketItem.originPrice * 25;
    const prixSorSac = marketItem.localMarketPrice * 25;
    const prixDakarSac = marketItem.dakarPrice * 25;

    const speechWolof = `Tay ci Marché Sor, sacu ${matchedProduct.produit} 25kg mi ngi ci ${prixSorSac.toLocaleString()} FCFA. Bu ko jaay ci suuf ${prixChampSac.toLocaleString()} FCFA ci tool bi !`;
    const speechFrench = `Aujourd'hui au Marché Sor à Saint-Louis, le ${matchedProduct.produit} se vend à ${prixSorSac.toLocaleString()} FCFA le sac de 25kg. Ne vendez pas au champ en dessous de ${prixChampSac.toLocaleString()} FCFA !`;
    const phoneticTts = isWolof
      ? `Tay ci Marché Sor, sacou ${matchedProduct.produit} mingui ci ${prixSorSac.toLocaleString()} francs. Bou ko diay ci souf ${prixChampSac.toLocaleString()} francs ci tool bi.`
      : speechFrench;

    return {
      intent: 'PRIX_MARCHE',
      lang,
      query: queryText,
      speechReply: {
        wolof: speechWolof,
        french: speechFrench,
        phoneticForTts: phoneticTts,
      },
      marketData: {
        produit: matchedProduct.produit,
        prixChamp: prixChampSac,
        prixSor: prixSorSac,
        prixDakar: prixDakarSac,
        unit: 'sac de 25 kg',
        tendance: marketItem.trend,
        conseil: `Alerte E-Ndougou : Les bana-banas proposent actuellement ${prixChampSac - 2000} F. Exigez au moins ${prixChampSac} F au bord du champ ou mutualisez le transport vers Sor pour gagner ${prixSorSac - prixChampSac} F de plus par sac !`,
      },
    };
  }

  // CAS 3 : Météo et Irrigation
  if (isWeather) {
    const speechWolof = `Tawul tay ci Vallée bi, waaye tangor bi dina yéeg 39 degrés ak ngelaw lu wow. Arroser-l ci suba tél wala ci guddi ngir ndox mi baña wow !`;
    const speechFrench = `Pas de pluie prévue dans la Vallée du Fleuve. Fortes chaleurs attendues à 39°C avec vent sec d'harmattan. Privilégiez une irrigation tôt le matin ou après 18h pour préserver l'eau.`;
    const phoneticTts = isWolof
      ? `Tawoul tay ci Vallée bi, waaye tangor bi dina yéégué 39 degrés. Arroser-le ci souba tél wala ci goudi.`
      : speechFrench;

    return {
      intent: 'METEO_CONSEIL',
      lang,
      query: queryText,
      speechReply: {
        wolof: speechWolof,
        french: speechFrench,
        phoneticForTts: phoneticTts,
      },
      weatherData: {
        lieu: matchedCommune,
        temperature: 39,
        condition: 'Ensoleillé & Vent Sec (Harmattan)',
        vent: '24 km/h Nord-Est',
        conseilIrrigation: 'Évitez absolument d’irriguer entre 11h et 16h : le taux d’évaporation atteint 65%. Privilégiez la submersion contrôlée après le coucher du soleil.',
      },
    };
  }

  // CAS 4 : Conseil agronomique / ravageurs
  const speechWolof = `Ngir sa mbay mi, bu fekkee dafa am yoo wala xob yi dëgguñu, bayil pesticide simik yi. Defal WALIAul nim ak saabu marseille wala nga jokkoo ak agent SAED bi.`;
  const speechFrench = `Pour protéger votre culture contre les parasites ou le flétrissement, évitez les produits chimiques non dosés. Un traitement bio à base d'huile de neem et de savon noir est recommandé. Contactez un conseiller E-Ndougou si le jaunissement persiste.`;
  const phoneticTts = isWolof
    ? `Ngir sa mbaye mi, bou fékké dafa am yoo wala xob yi diékhoone, bayil pesticide chimique yi. Diefal huile de neem.`
    : speechFrench;

  return {
    intent: 'CONSEIL_AGRO',
    lang,
    query: queryText,
    speechReply: {
      wolof: speechWolof,
      french: speechFrench,
      phoneticForTts: phoneticTts,
    },
    adviceData: {
      titre: `Protection & Santé : ${matchedProduct.produit}`,
      conseil: 'Le jaunissement des feuilles dans le Walo est généralement causé soit par le stress hydrique lié au vent sec, soit par une carence en azote post-irrigation.',
      actionRecommandee: 'Apportez un engrais organique équilibré et vérifiez le drainage de la parcelle pour éviter la pourriture du collet.',
    },
  };
}
