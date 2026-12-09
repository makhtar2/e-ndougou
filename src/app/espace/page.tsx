import type { Metadata } from 'next';
import EspaceView from '@/components/chaine/EspaceView';

export const metadata: Metadata = {
  title: 'Mon espace · Tableau de bord, commandes et lots',
  description: 'Votre espace E-Ndougou : tableau de bord, commandes sécurisées, lots et traçabilité, selon votre rôle dans la chaîne agricole.',
};

export default function EspacePage() {
  return <EspaceView />;
}
