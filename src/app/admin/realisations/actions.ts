'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '../require-admin';
import { sql } from '@/lib/db';

export interface RealisationFormState {
  error?: string;
}

function parseRealisation(formData: FormData) {
  return {
    titre: String(formData.get('titre') ?? '').trim(),
    culture: String(formData.get('culture') ?? '').trim(),
    surface: String(formData.get('surface') ?? '').trim(),
    technique: String(formData.get('technique') ?? '').trim(),
    resultats: String(formData.get('resultats') ?? '').trim(),
    description: String(formData.get('description') ?? '').trim(),
    image: String(formData.get('image') ?? '').trim() || '/realisations/piment.svg',
    icon: String(formData.get('icon') ?? '').trim() || 'grass',
    position: Number(formData.get('position') ?? 0) || 0,
  };
}

function validateRealisation(values: ReturnType<typeof parseRealisation>): string | null {
  if (!values.titre) return 'Le titre est requis.';
  return null;
}

export async function createRealisation(
  _prevState: RealisationFormState,
  formData: FormData,
): Promise<RealisationFormState> {
  await requireAdmin();
  const v = parseRealisation(formData);
  const validationError = validateRealisation(v);
  if (validationError) return { error: validationError };

  await sql`
    insert into realisations (titre, culture, surface, technique, resultats, description, image, icon, position)
    values (${v.titre}, ${v.culture}, ${v.surface}, ${v.technique}, ${v.resultats}, ${v.description}, ${v.image}, ${v.icon}, ${v.position})
  `;

  revalidatePath('/', 'layout');
  redirect('/admin/realisations');
}

export async function updateRealisation(
  id: string,
  _prevState: RealisationFormState,
  formData: FormData,
): Promise<RealisationFormState> {
  await requireAdmin();
  const v = parseRealisation(formData);
  const validationError = validateRealisation(v);
  if (validationError) return { error: validationError };

  await sql`
    update realisations
    set titre = ${v.titre}, culture = ${v.culture}, surface = ${v.surface}, technique = ${v.technique},
        resultats = ${v.resultats}, description = ${v.description}, image = ${v.image},
        icon = ${v.icon}, position = ${v.position}
    where id = ${id}
  `;

  revalidatePath('/', 'layout');
  redirect('/admin/realisations');
}

export async function deleteRealisation(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id) return;

  await sql`delete from realisations where id = ${id}`;
  revalidatePath('/', 'layout');
  redirect('/admin/realisations');
}
