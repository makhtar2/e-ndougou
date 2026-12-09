import Link from 'next/link';
import { requireAdmin } from './require-admin';
import { sql } from '@/lib/db';

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [[{ count: produits }], [{ count: realisations }], [{ count: articles }]] =
    await Promise.all([
      sql<{ count: number }>`select count(*)::int from produits`,
      sql<{ count: number }>`select count(*)::int from realisations`,
      sql<{ count: number }>`select count(*)::int from articles`,
    ]);

  const cards = [
    { href: '/admin/produits', label: 'Produits', count: produits ?? 0 },
    { href: '/admin/realisations', label: 'Réalisations', count: realisations ?? 0 },
    { href: '/admin/articles', label: 'Articles', count: articles ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Tableau de bord</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="card p-6 space-y-2 group">
            <p className="text-sm font-semibold text-ink-soft">{card.label}</p>
            <p className="h-display text-3xl text-ocean group-hover:text-abyss">
              {card.count}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
