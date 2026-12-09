import { requireAdmin } from '../require-admin';
import ChangePasswordForm from './ChangePasswordForm';

export default async function ComptePage() {
  const { user } = await requireAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="h-display text-2xl md:text-3xl text-ink">Mon compte</h1>
        <p className="text-ink-soft mt-1">{user.email}</p>
      </div>
      <div className="card p-6 md:p-8 space-y-5">
        <h2 className="font-semibold text-ink">Changer le mot de passe</h2>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
