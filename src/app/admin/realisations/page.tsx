import Link from 'next/link';
import { requireAdmin } from '../require-admin';
import { sql } from '@/lib/db';
import { deleteRealisation } from './actions';

interface RealisationListRow {
  id: string;
  titre: string;
  culture: string;
  surface: string;
}

export default async function AdminRealisationsPage() {
  await requireAdmin();

  const realisations = await sql<RealisationListRow>`
    select id, titre, culture, surface
    from realisations
    order by position asc
  `;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h-display text-2xl md:text-3xl text-ink">Réalisations</h1>
        <Link href="/admin/realisations/nouveau" className="btn btn-primary !py-2.5 text-sm">
          + Nouvelle réalisation
        </Link>
      </div>

      <div className="card divide-y divide-ink/8">
        {(realisations ?? []).map((r) => (
          <div key={r.id} className="p-4 flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-48">
              <p className="font-semibold text-ink">{r.titre}</p>
              <p className="text-sm text-ink-faint">{r.culture} · {r.surface}</p>
            </div>
            <Link href={`/admin/realisations/${r.id}`} className="btn btn-outline !py-2 !px-3.5 text-sm">
              Modifier
            </Link>
            <form action={deleteRealisation}>
              <input type="hidden" name="id" value={r.id} />
              <button
                type="submit"
                className="btn btn-outline !py-2 !px-3.5 text-sm !border-ink/15 !text-ink-soft hover:!bg-red-50 hover:!text-red-700 hover:!border-red-200"
              >
                Supprimer
              </button>
            </form>
          </div>
        ))}
        {(realisations ?? []).length === 0 && (
          <p className="p-6 text-ink-faint text-sm">Aucune réalisation pour le moment.</p>
        )}
      </div>
    </div>
  );
}
