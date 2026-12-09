import { notFound } from 'next/navigation';
import { requireAdmin } from '../../require-admin';
import ArticleForm from '../ArticleForm';
import { updateArticle } from '../actions';
import { toArticle, type ArticleRow } from '@/data/articles';
import { sql } from '@/lib/db';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function EditArticlePage({ params }: Props) {
  const { slug } = await params;
  await requireAdmin();

  const rows = await sql<ArticleRow & { publie: boolean }>`
    select slug, titre, categorie, icon, date, resume, contenu, publie
    from articles
    where slug = ${slug}
  `;
  const data = rows[0];
  if (!data) notFound();

  const article = { ...toArticle(data), publie: data.publie };
  const updateThisArticle = updateArticle.bind(null, slug);

  return (
    <div className="space-y-6">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Modifier : {article.titre}</h1>
      <ArticleForm action={updateThisArticle} defaultValues={article} submitLabel="Enregistrer" />
    </div>
  );
}
