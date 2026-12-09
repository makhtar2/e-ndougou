# E-Ndougou

Marché en ligne des produits du champ **et de la pêche** (Saint-Louis, fleuve Sénégal).
Projet copié depuis l'application web Walo Agro Tech, avec une famille **Poissons** en plus.

## Démarrer

```bash
npm install
cp .env.example .env.local   # à remplir avec la base de données et les clés de CE client
npm run dev                  # http://localhost:3000
```

## La partie poisson

- 3e onglet **Poissons** dans le marché et à l'ajout de produit (`src/data/catalogue.ts`) :
  thiof, capitaine, dorade, sompat, yaboy, chinchard, maquereau, tilapia, silure, crevettes, poulpe.
- Catégorie `POISSONS`, unité `caisse 25 kg`, lieu de vente **Guet Ndar** (`src/data/chaine.ts`).
- Lieux de retrait : « Au quai de pêche (Guet Ndar) », « À la chambre froide ».
- Boutiques de démonstration : *Mareyage Guet Ndar* et *Poissons du Fleuve Ndèye Fatou*.

## Identité visuelle (différente de Walo)

- **Couleurs** (`src/app/globals.css`) : `ocean` (bleu de la marque), `abyss` (bleu nuit), `lagoon` (turquoise),
  `coral` (actions, micro), `dune` / `foam` (fonds). Aplats francs, plus de dégradés verts.
- **Polices** : Bricolage Grotesque (titres) + Plus Jakarta Sans (texte), via `next/font` (auto-hébergées).
- **Boutons « pressables »** (épaisseur dessous qui s'enfonce), cartes à image en médaillon, motif de vagues.
- **Navigation** : en-tête sombre sur ordinateur ; sur téléphone, barre flottante sombre + bouton micro corail à part.
- **Accueil** (`src/components/Accueil.tsx`) : bandeau océan, raccourcis ronds, « Arrivage du jour » du poisson.
- **Logo** : sources dans `design/` (`logo.svg`, `icon-maskable.svg`) ; icônes PWA, favicon et écrans de démarrage régénérés.

## À compléter pour le client

- `src/data/site.ts` : numéro WhatsApp, téléphone, e-mail, page Facebook, fondateur.
- Logo définitif si le client en a un (remplacer `design/logo.svg` puis régénérer les icônes).
- Photos de poissons dans `public/produits/` (pour l'instant une illustration s'affiche).
- Nouvelle base de données Neon et nouveau projet Vercel (rien n'est relié à Walo).
