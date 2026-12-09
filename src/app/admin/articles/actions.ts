'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '../require-admin';
import { sql } from '@/lib/db';

export interface ArticleFormState {
  error?: string;
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseArticle(formData: FormData) {
  return {
    slug: String(formData.get('slug') ?? '').trim(),
    titre: String(formData.get('titre') ?? '').trim(),
    categorie: String(formData.get('categorie') ?? '').trim(),
    icon: String(formData.get('icon') ?? '').trim() || 'grass',
    resume: String(formData.get('resume') ?? '').trim(),
    date: String(formData.get('date') ?? ''),
    publie: formData.get('publie') === 'on',
    contenuRaw: String(formData.get('contenu') ?? '[]'),
  };
}

function validateArticle(values: ReturnType<typeof parseArticle>) {
  if (!values.slug || !SLUG_RE.test(values.slug)) {
    return { error: 'Le slug doit contenir uniquement des minuscules, chiffres et tirets.' };
  }
  if (!values.titre) return { error: 'Le titre est requis.' };
  if (!values.date) return { error: 'La date est requise.' };

  let contenu: unknown;
  try {
    contenu = JSON.parse(values.contenuRaw);
  } catch {
    return { error: 'Le contenu doit être un JSON valide.' };
  }
  if (!Array.isArray(contenu)) {
    return { error: 'Le contenu doit être un tableau de sections.' };
  }

  return {
    row: {
      slug: values.slug,
      titre: values.titre,
      categorie: values.categorie,
      icon: values.icon,
      resume: values.resume,
      date: values.date,
      publie: values.publie,
      contenu,
    },
  };
}

export async function createArticle(
  _prevState: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  await requireAdmin();
  const values = parseArticle(formData);
  const result = validateArticle(values);
  if ('error' in result) return result;
  const r = result.row;

  await sql`
    insert into articles (slug, titre, categorie, icon, resume, date, publie, contenu)
    values (${r.slug}, ${r.titre}, ${r.categorie}, ${r.icon}, ${r.resume}, ${r.date}, ${r.publie}, ${JSON.stringify(r.contenu)}::jsonb)
  `;

  revalidatePath('/', 'layout');
  redirect('/admin/articles');
}

export async function updateArticle(
  currentSlug: string,
  _prevState: ArticleFormState,
  formData: FormData,
): Promise<ArticleFormState> {
  await requireAdmin();
  const values = parseArticle(formData);
  const result = validateArticle(values);
  if ('error' in result) return result;
  const r = result.row;

  await sql`
    update articles
    set slug = ${r.slug}, titre = ${r.titre}, categorie = ${r.categorie}, icon = ${r.icon},
        resume = ${r.resume}, date = ${r.date}, publie = ${r.publie}, contenu = ${JSON.stringify(r.contenu)}::jsonb
    where slug = ${currentSlug}
  `;

  revalidatePath('/', 'layout');
  redirect('/admin/articles');
}

export async function deleteArticle(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get('slug') ?? '');
  if (!slug) return;

  await sql`delete from articles where slug = ${slug}`;
  revalidatePath('/', 'layout');
  redirect('/admin/articles');
}
