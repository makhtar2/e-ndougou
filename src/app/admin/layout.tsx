import type { Metadata } from 'next';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';
import { logout } from './actions';

export const metadata: Metadata = {
  title: {
    default: 'Espace admin',
    template: '%s · Admin · E-Ndougou',
  },
  robots: { index: false, follow: false },
};

const NAV = [
  { href: '/admin', label: 'Tableau de bord' },
  { href: '/admin/produits', label: 'Produits' },
  { href: '/admin/realisations', label: 'Réalisations' },
  { href: '/admin/articles', label: 'Articles' },
  { href: '/admin/compte', label: 'Mon compte' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  // Page de connexion : pas de session à exiger, pas de chrome admin.
  if (!user) {
    return children;
  }

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
        <nav className="flex flex-wrap gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3.5 py-2 rounded-full text-sm font-medium text-ink-soft hover:text-ocean hover:bg-lagoon-soft/60 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm text-ink-faint">
          <span>{user.email}</span>
          <form action={logout}>
            <button type="submit" className="btn btn-outline !py-2 !px-3.5 text-sm">
              Déconnexion
            </button>
          </form>
        </div>
      </div>

      {children}
    </div>
  );
}
