import type { Metadata } from 'next';
import CarteProducteurs from '@/components/CarteProducteurs';

export const metadata: Metadata = {
  title: 'Carte des boutiques',
  description: 'Les boutiques de la Vallée du Fleuve sur une carte : produits, distance et itinéraire.',
};

export default function CartePage() {
  return <CarteProducteurs />;
}
