import type { Metadata } from 'next';
import PasseportLot from '@/components/chaine/PasseportLot';

export const metadata: Metadata = {
  title: 'Passeport du lot · Traçabilité',
  description: 'Origine, étapes de transformation et ventes d’un lot E-Ndougou, du champ à la table.',
};

export default async function LotPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <PasseportLot code={decodeURIComponent(code)} />;
}
