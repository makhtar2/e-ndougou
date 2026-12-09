import Link from 'next/link';
import { requireAdmin } from '../require-admin';
import { formatPrix } from '@/data/produits';
import { sql } from '@/lib/db';
import { deleteProduit } from './actions';

interface ProduitListRow {
  id: string;
  nom: string;
  categorie: string;
  prix: number;
  unite: string;
  disponible: boolean;
}

export default async function AdminProduitsPage() {
  await requireAdmin();

  const produits = await sql<ProduitListRow>`
    select id, nom, categorie, prix, unite, disponible
    from produits
    order by position asc
  `;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h-display text-2xl md:text-3xl text-ink">Produits</h1>
        <Link href="/admin/produits/nouveau" className="btn btn-primary !py-2.5 text-sm">
          + Nouveau produit
        </Link>
      </div>

      <div className="card divide-y divide-ink/8">
        {(produits ?? []).map((p) => (
          <div key={p.id} className="p-4 flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-48">
              <p className="font-semibold text-ink">{p.nom}</p>
              <p className="text-sm text-ink-faint">
                {p.categorie} · {formatPrix(p.prix)} / {p.unite}
                {!p.disponible && ' · Épuisé'}
              </p>
            </div>
            <Link href={`/admin/produits/${p.id}`} className="btn btn-outline !py-2 !px-3.5 text-sm">
              Modifier
            </Link>
            <form action={deleteProduit}>
              <input type="hidden" name="id" value={p.id} />
              <button
                type="submit"
                className="btn btn-outline !py-2 !px-3.5 text-sm !border-ink/15 !text-ink-soft hover:!bg-red-50 hover:!text-red-700 hover:!border-red-200"
              >
                Supprimer
              </button>
            </form>
          </div>
        ))}
        {(produits ?? []).length === 0 && (
          <p className="p-6 text-ink-faint text-sm">Aucun produit pour le moment.</p>
        )}
      </div>
    </div>
  );
}
