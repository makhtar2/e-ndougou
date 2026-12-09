import Link from 'next/link';
import { requireAdmin } from '../require-admin';
import { sql } from '@/lib/db';
import { deleteArticle } from './actions';

interface ArticleListRow {
  slug: string;
  titre: string;
  categorie: string;
  date: string | Date;
  publie: boolean;
}

export default async function AdminArticlesPage() {
  await requireAdmin();

  const rows = await sql<ArticleListRow>`
    select slug, titre, categorie, date, publie
    from articles
    order by date desc
  `;
  const articles = rows.map((a) => ({
    ...a,
    date: a.date instanceof Date ? a.date.toISOString().slice(0, 10) : String(a.date),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h-display text-2xl md:text-3xl text-ink">Articles</h1>
        <Link href="/admin/articles/nouveau" className="btn btn-primary !py-2.5 text-sm">
          + Nouvel article
        </Link>
      </div>

      <div className="card divide-y divide-ink/8">
        {(articles ?? []).map((a) => (
          <div key={a.slug} className="p-4 flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-48">
              <p className="font-semibold text-ink">
                {a.titre}
                {!a.publie && (
                  <span className="ml-2 text-xs font-semibold text-dune uppercase align-middle">
                    Brouillon
                  </span>
                )}
              </p>
              <p className="text-sm text-ink-faint">{a.categorie} · {a.date}</p>
            </div>
            <Link href={`/admin/articles/${a.slug}`} className="btn btn-outline !py-2 !px-3.5 text-sm">
              Modifier
            </Link>
            <form action={deleteArticle}>
              <input type="hidden" name="slug" value={a.slug} />
              <button
                type="submit"
                className="btn btn-outline !py-2 !px-3.5 text-sm !border-ink/15 !text-ink-soft hover:!bg-red-50 hover:!text-red-700 hover:!border-red-200"
              >
                Supprimer
              </button>
            </form>
          </div>
        ))}
        {(articles ?? []).length === 0 && (
          <p className="p-6 text-ink-faint text-sm">Aucun article pour le moment.</p>
        )}
      </div>
    </div>
  );
}
