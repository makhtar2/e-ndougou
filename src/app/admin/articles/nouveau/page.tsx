import { requireAdmin } from '../../require-admin';
import ArticleForm from '../ArticleForm';
import { createArticle } from '../actions';

export default async function NouvelArticlePage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <h1 className="h-display text-2xl md:text-3xl text-ink">Nouvel article</h1>
      <ArticleForm action={createArticle} submitLabel="Créer l'article" />
    </div>
  );
}
