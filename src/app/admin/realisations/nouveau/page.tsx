import { requireAdmin } from '../../require-admin';
import RealisationForm from '../RealisationForm';
import { createRealisation } from '../actions';

export default async function NouvelleRealisationPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Nouvelle réalisation</h1>
      <RealisationForm action={createRealisation} submitLabel="Créer la réalisation" />
    </div>
  );
}
