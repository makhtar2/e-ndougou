'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  createSessionCookie,
  clearSessionCookie,
  findAdminByEmail,
  updateAdminPassword,
  verifyPassword,
} from '@/lib/auth';
import { requireAdmin } from './require-admin';

export interface LoginState {
  error?: string;
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email et mot de passe requis.' };
  }

  const admin = await findAdminByEmail(email);
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return { error: 'Identifiants invalides.' };
  }

  await createSessionCookie(admin.email);
  revalidatePath('/', 'layout');
  redirect('/admin');
}

export async function logout() {
  await clearSessionCookie();
  revalidatePath('/', 'layout');
  redirect('/admin/login');
}

export interface ChangePasswordState {
  error?: string;
  success?: boolean;
}

export async function changePassword(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const password = String(formData.get('password') ?? '');
  const confirmation = String(formData.get('confirmation') ?? '');

  if (password.length < 8) {
    return { error: 'Le mot de passe doit contenir au moins 8 caractères.' };
  }
  if (password !== confirmation) {
    return { error: 'Les deux mots de passe ne correspondent pas.' };
  }

  const { user } = await requireAdmin();
  await updateAdminPassword(user.email, password);

  return { success: true };
}
