import type { Metadata } from 'next';
import AfficheBoutique from '@/components/boutique/AfficheBoutique';

export const metadata: Metadata = { title: 'Affiche de la boutique', robots: { index: false } };

export default async function AffichePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <AfficheBoutique slug={decodeURIComponent(slug)} />;
}
