export interface MarketPrice {
  id: string;
  name: string;
  category: "oignon" | "riz" | "tomate" | "maraichage";
  originPrice: number; // Prix champ (Dagana/Ross Béthio)
  localMarketPrice: number; // Prix Marché Sor (Saint-Louis)
  dakarPrice: number; // Prix Sandaga/Dakar
  unit: string;
  trend: "up" | "down" | "stable";
  changePercent: number;
  lastUpdated: string;
}

export interface CropStock {
  id: string;
  name: string;
  category: "oignon" | "riz" | "tomate" | "maraichage";
  variety: string;
  location: string;
  producer: string;
  contactPhone: string;
  tonnage: number;
  pricePerKg: number;
  storageCondition: string;
  harvestDate: string;
  bestBefore: string;
  qualityGrade: "Grade A - Export" | "Grade A - Local" | "Standard";
  imageUrl: string;
  isTraceable: boolean;
  batchCode: string;
}

export interface MapPoint {
  id: string;
  name: string;
  type: "stockage" | "marche" | "transformation" | "champ";
  location: string;
  lat: number;
  lng: number;
  capacity?: string;
  status: string;
}

export const MARKET_PRICES: MarketPrice[] = [
  {
    id: "p1",
    name: "Oignon Galmi de Podor",
    category: "oignon",
    originPrice: 380,
    localMarketPrice: 520,
    dakarPrice: 680,
    unit: "kg",
    trend: "up",
    changePercent: 6.2,
    lastUpdated: "Aujourd'hui, 08h30",
  },
  {
    id: "p2",
    name: "Riz Paddy Sahel 108",
    category: "riz",
    originPrice: 195,
    localMarketPrice: 360,
    dakarPrice: 420,
    unit: "kg",
    trend: "stable",
    changePercent: 0.8,
    lastUpdated: "Aujourd'hui, 09h15",
  },
  {
    id: "p3",
    name: "Tomate fraîche Roma",
    category: "tomate",
    originPrice: 320,
    localMarketPrice: 480,
    dakarPrice: 650,
    unit: "kg",
    trend: "down",
    changePercent: -4.5,
    lastUpdated: "Aujourd'hui, 07h45",
  },
  {
    id: "p4",
    name: "Patate Douce Orange (Rao)",
    category: "maraichage",
    originPrice: 280,
    localMarketPrice: 420,
    dakarPrice: 550,
    unit: "kg",
    trend: "up",
    changePercent: 3.5,
    lastUpdated: "Aujourd'hui, 10h00",
  },
  {
    id: "p5",
    name: "Carotte fraîche de Dagana",
    category: "maraichage",
    originPrice: 390,
    localMarketPrice: 540,
    dakarPrice: 700,
    unit: "kg",
    trend: "up",
    changePercent: 2.8,
    lastUpdated: "Aujourd'hui, 08h00",
  },
];

export const INITIAL_STOCKS: CropStock[] = [
  {
    id: "stk-01",
    name: "Oignon Violet de Galmi",
    category: "oignon",
    variety: "Galmi Supérieur",
    location: "Podor / Dagana",
    producer: "GIE Bokk Jom (Samba Diallo)",
    contactPhone: "+221771234567",
    tonnage: 28,
    pricePerKg: 390,
    storageCondition: "Chambre froide solaire pilote (12°C)",
    harvestDate: "28 Septembre 2026",
    bestBefore: "15 Novembre 2026",
    qualityGrade: "Grade A - Export",
    imageUrl: "/produits/aubergine.jpg",
    isTraceable: true,
    batchCode: "WALO-POD-2026-089",
  },
  {
    id: "stk-02",
    name: "Riz Blanc Usiné de la Vallée",
    category: "riz",
    variety: "Sahel 108 Parfumé",
    location: "Ross Béthio",
    producer: "Union Rizeries du Walo (Aissatou Ba)",
    contactPhone: "+221772345678",
    tonnage: 45,
    pricePerKg: 350,
    storageCondition: "Entrepôt sec ventilé (Ross Béthio)",
    harvestDate: "20 Septembre 2026",
    bestBefore: "Juin 2027",
    qualityGrade: "Grade A - Local",
    imageUrl: "/produits/mangue.jpg",
    isTraceable: true,
    batchCode: "WALO-ROSS-2026-112",
  },
  {
    id: "stk-03",
    name: "Tomates Fraîches de Plein Champ",
    category: "tomate",
    variety: "Roma Industrielle",
    location: "Dagana / Richard-Toll",
    producer: "GIE Femmes Émergentes",
    contactPhone: "+221773456789",
    tonnage: 15,
    pricePerKg: 340,
    storageCondition: "Bacs aérés ombragés (prêt transport)",
    harvestDate: "01 Octobre 2026",
    bestBefore: "08 Octobre 2026",
    qualityGrade: "Standard",
    imageUrl: "/produits/tomates.jpg",
    isTraceable: true,
    batchCode: "WALO-DAG-2026-045",
  },
  {
    id: "stk-04",
    name: "Patate Douce Bio à Chair Orange",
    category: "maraichage",
    variety: "Béto Bio",
    location: "Gandiol / Rao",
    producer: "Coopérative Maraîchère de Rao",
    contactPhone: "+221774567890",
    tonnage: 12,
    pricePerKg: 300,
    storageCondition: "Entrepôt traditionnel aéré",
    harvestDate: "29 Septembre 2026",
    bestBefore: "30 Octobre 2026",
    qualityGrade: "Grade A - Local",
    imageUrl: "/produits/aubergine.jpg",
    isTraceable: true,
    batchCode: "WALO-RAO-2026-031",
  },
  {
    id: "stk-05",
    name: "Carottes Fraîches du Terroir",
    category: "maraichage",
    variety: "Nantaise de la Vallée",
    location: "Dagana",
    producer: "Ferme Moderne du Fleuve",
    contactPhone: "+221775678901",
    tonnage: 9,
    pricePerKg: 420,
    storageCondition: "Chambre froide mutualisée",
    harvestDate: "02 Octobre 2026",
    bestBefore: "22 Octobre 2026",
    qualityGrade: "Grade A - Export",
    imageUrl: "/produits/carottes.jpg",
    isTraceable: true,
    batchCode: "WALO-DAG-2026-077",
  },
];

export const MAP_HUBS: MapPoint[] = [
  {
    id: "hub-1",
    name: "Chambre Froide Solaire n°1 (Hub Ross Béthio)",
    type: "stockage",
    location: "Ross Béthio (RN2)",
    lat: 16.295,
    lng: -16.143,
    capacity: "Taux occupation : 65% (120T / 180T)",
    status: "Opérationnel • Température : +11.5°C",
  },
  {
    id: "hub-2",
    name: "Unité Rizerie & Silos de Dagana",
    type: "transformation",
    location: "Entrée Dagana",
    lat: 16.518,
    lng: -15.502,
    capacity: "Capacité usinage : 40T / jour",
    status: "En production continue",
  },
  {
    id: "hub-3",
    name: "Marché Central Sor (Point Débarquement)",
    type: "marche",
    location: "Saint-Louis Commune (Sor)",
    lat: 16.023,
    lng: -16.495,
    capacity: "Plateforme B2B Grossistes & Détaillants",
    status: "Activité haute (Cotations quotidiennes)",
  },
  {
    id: "hub-4",
    name: "Centre Logistique & Stockage Richard-Toll",
    type: "stockage",
    location: "Richard-Toll Nord",
    lat: 16.462,
    lng: -15.698,
    capacity: "Taux occupation : 40% (80T / 200T)",
    status: "Disponible pour réservations immédiates",
  },
  {
    id: "hub-5",
    name: "Pôle Maraîcher de Rao / Gandiol",
    type: "champ",
    location: "Rao (Sortie Sud Saint-Louis)",
    lat: 15.932,
    lng: -16.442,
    capacity: "Récoltes actives en cours",
    status: "Approvisionnement direct Saint-Louis",
  },
];
