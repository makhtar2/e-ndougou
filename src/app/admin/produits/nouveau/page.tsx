import { requireAdmin } from '../../require-admin';
import ProduitForm from '../ProduitForm';
import { createProduit } from '../actions';

export default async function NouveauProduitPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Nouveau produit</h1>
      <ProduitForm action={createProduit} submitLabel="Créer le produit" />
    </div>
  );
}
