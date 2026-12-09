import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'E-Ndougou · Marché de la Vallée',
    short_name: 'E-Ndougou',
    description: 'Le marché des récoltes de la Vallée du Fleuve Sénégal : chaque vendeur ouvre sa boutique, les clients commandent et viennent retirer.',
    start_url: '/?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    background_color: '#072e40',
    theme_color: '#f5f9fa',
    orientation: 'portrait',
    lang: 'fr-SN',
    dir: 'ltr',
    categories: ['business', 'shopping', 'food'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Marché', short_name: 'Marché', description: 'Les lots disponibles', url: '/marche?source=shortcut', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Publier un lot', short_name: 'Publier', description: 'Mettre un lot en vente', url: '/vendre?source=shortcut', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Mon espace', short_name: 'Mon espace', description: 'Commandes et tableau de bord', url: '/espace?source=shortcut', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
