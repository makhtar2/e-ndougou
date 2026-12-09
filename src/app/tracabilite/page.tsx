import type { Metadata } from 'next';
import PageTop from '@/components/PageTop';
import VerifierLot from '@/components/chaine/VerifierLot';

export const metadata: Metadata = {
  title: 'Traçabilité · Vérifier l’origine d’un lot',
  description: 'Entrez le code d’un lot ou scannez son QR code : origine, transformation et vendeur, du champ à la table.',
};

export default function TracabilitePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <PageTop
        eyebrow="Origine garantie · Terroir du Walo"
        title="Vérifier l’origine d’un lot"
        subtitle="Savoir qui a cultivé votre riz ou vos oignons, où ils ont été transformés et comment ils sont arrivés jusqu’à vous."
      />
      <VerifierLot />
    </div>
  );
}
