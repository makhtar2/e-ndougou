'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '../require-admin';
import { CATEGORIES, CategorieProduit } from '@/data/produits';
import { sql } from '@/lib/db';

export interface ProduitFormState {
  error?: string;
}

function parseProduit(formData: FormData) {
  return {
    nom: String(formData.get('nom') ?? '').trim(),
    categorie: String(formData.get('categorie') ?? ''),
    prix: Number(formData.get('prix') ?? 0),
    unite: String(formData.get('unite') ?? '').trim(),
    description: String(formData.get('description') ?? '').trim(),
    image: String(formData.get('image') ?? '').trim() || '/produits/mangue.jpg',
    disponible: formData.get('disponible') === 'on',
    position: Number(formData.get('position') ?? 0) || 0,
  };
}

function validateProduit(values: ReturnType<typeof parseProduit>): string | null {
  if (!values.nom) return 'Le nom est requis.';
  if (!CATEGORIES.includes(values.categorie as CategorieProduit)) return 'Catégorie invalide.';
  if (!Number.isFinite(values.prix) || values.prix < 0) return 'Prix invalide.';
  return null;
}

export async function createProduit(
  _prevState: ProduitFormState,
  formData: FormData,
): Promise<ProduitFormState> {
  await requireAdmin();
  const v = parseProduit(formData);
  const validationError = validateProduit(v);
  if (validationError) return { error: validationError };

  await sql`
    insert into produits (nom, categorie, prix, unite, description, image, disponible, position)
    values (${v.nom}, ${v.categorie}, ${v.prix}, ${v.unite}, ${v.description}, ${v.image}, ${v.disponible}, ${v.position})
  `;

  revalidatePath('/', 'layout');
  redirect('/admin/produits');
}

export async function updateProduit(
  id: string,
  _prevState: ProduitFormState,
  formData: FormData,
): Promise<ProduitFormState> {
  await requireAdmin();
  const v = parseProduit(formData);
  const validationError = validateProduit(v);
  if (validationError) return { error: validationError };

  await sql`
    update produits
    set nom = ${v.nom}, categorie = ${v.categorie}, prix = ${v.prix}, unite = ${v.unite},
        description = ${v.description}, image = ${v.image}, disponible = ${v.disponible},
        position = ${v.position}
    where id = ${id}
  `;

  revalidatePath('/', 'layout');
  redirect('/admin/produits');
}

export async function deleteProduit(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (!id) return;

  await sql`delete from produits where id = ${id}`;
  revalidatePath('/', 'layout');
  redirect('/admin/produits');
}
