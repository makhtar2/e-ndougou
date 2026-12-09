import type { Metadata } from 'next';
import RecuCommande from '@/components/chaine/RecuCommande';

export const metadata: Metadata = {
  title: 'Reçu de commande',
  robots: { index: false, follow: false },
};

export default async function RecuPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return <RecuCommande refCommande={decodeURIComponent(ref)} />;
}
