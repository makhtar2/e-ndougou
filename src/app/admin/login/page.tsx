import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Connexion admin',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="max-w-sm mx-auto px-5 py-16 md:py-24">
      <div className="card p-7 space-y-6">
        <div className="space-y-1.5">
          <span className="eyebrow">E-Ndougou 4.0</span>
          <h1 className="h-display text-2xl text-ink">Espace admin</h1>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
