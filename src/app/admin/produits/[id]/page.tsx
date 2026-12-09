import { notFound } from 'next/navigation';
import { requireAdmin } from '../../require-admin';
import ProduitForm from '../ProduitForm';
import { updateProduit } from '../actions';
import { sql } from '@/lib/db';
import type { Produit } from '@/data/produits';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProduitPage({ params }: Props) {
  const { id } = await params;
  await requireAdmin();

  const rows = await sql<Produit & { position: number }>`
    select id, nom, categorie, prix, unite, description, image, disponible, position
    from produits
    where id = ${id}
  `;
  const produit = rows[0];
  if (!produit) notFound();

  const updateThisProduit = updateProduit.bind(null, id);

  return (
    <div className="space-y-6">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Modifier : {produit.nom}</h1>
      <ProduitForm
        action={updateThisProduit}
        defaultValues={produit}
        defaultPosition={produit.position}
        submitLabel="Enregistrer"
      />
    </div>
  );
}
