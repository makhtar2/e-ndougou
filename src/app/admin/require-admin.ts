import 'server-only';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';

/** Vérification sûre de session, à appeler dans chaque page/action admin. */
export async function requireAdmin() {
  const user = await getSessionUser();

  if (!user) {
    redirect('/admin/login');
  }

  return { user };
}
