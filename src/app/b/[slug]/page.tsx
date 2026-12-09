import type { Metadata } from 'next';
import BoutiquePublique from '@/components/boutique/BoutiquePublique';

export const metadata: Metadata = {
  title: 'Boutique',
  description: 'Une boutique de la Vallée sur E-Ndougou : produits locaux, paiement sécurisé, retrait sur place.',
};

export default async function BoutiquePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BoutiquePublique slug={decodeURIComponent(slug)} />;
}
