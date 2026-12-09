'use client';

import { useActionState } from 'react';
import { ARTICLE_CATEGORIES, Article } from '@/data/articles';
import { ArticleFormState } from './actions';

type ArticleAction = (state: ArticleFormState, formData: FormData) => Promise<ArticleFormState>;

interface Props {
  action: ArticleAction;
  defaultValues?: Article & { publie: boolean };
  submitLabel: string;
}

const initialState: ArticleFormState = {};

const EXEMPLE_CONTENU = `[
  {
    "heading": "Titre de section",
    "paragraphs": ["Premier paragraphe.", "Deuxième paragraphe."]
  },
  {
    "heading": "Autre section",
    "list": ["Point 1", "Point 2"]
  }
]`;

export default function ArticleForm({ action, defaultValues, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15 transition-shadow';
  const labelClass = 'block text-sm font-semibold text-ink mb-1.5';

  return (
    <form action={formAction} className="space-y-4 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="titre" className={labelClass}>Titre</label>
          <input id="titre" name="titre" required defaultValue={defaultValues?.titre} className={inputClass} />
        </div>
        <div>
          <label htmlFor="slug" className={labelClass}>
            Slug <span className="text-ink-faint font-normal">(dans l&apos;URL)</span>
          </label>
          <input
            id="slug"
            name="slug"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="fiche-technique-piment"
            defaultValue={defaultValues?.slug}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="categorie" className={labelClass}>Catégorie</label>
          <select
            id="categorie"
            name="categorie"
            defaultValue={defaultValues?.categorie ?? ARTICLE_CATEGORIES[0]}
            className={inputClass}
          >
            {ARTICLE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="icon" className={labelClass}>
            Icône <span className="text-ink-faint font-normal">(Material Symbols)</span>
          </label>
          <input id="icon" name="icon" placeholder="grass" defaultValue={defaultValues?.icon} className={inputClass} />
        </div>
        <div>
          <label htmlFor="date" className={labelClass}>Date</label>
          <input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={defaultValues?.date}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="resume" className={labelClass}>Résumé</label>
        <textarea id="resume" name="resume" rows={2} defaultValue={defaultValues?.resume} className={inputClass} />
      </div>

      <div>
        <label htmlFor="contenu" className={labelClass}>
          Contenu <span className="text-ink-faint font-normal">(JSON — tableau de sections)</span>
        </label>
        <textarea
          id="contenu"
          name="contenu"
          rows={14}
          spellCheck={false}
          placeholder={EXEMPLE_CONTENU}
          defaultValue={defaultValues ? JSON.stringify(defaultValues.sections, null, 2) : ''}
          className={`${inputClass} font-mono text-sm`}
        />
        <p className="text-xs text-ink-faint mt-1.5">
          Chaque section : <code>heading</code> (titre) et <code>paragraphs</code> (liste de
          paragraphes) et/ou <code>list</code> (liste à puces).
        </p>
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
        <input
          type="checkbox"
          name="publie"
          defaultChecked={defaultValues?.publie ?? true}
          className="w-4 h-4 rounded accent-ocean"
        />
        Publié (visible sur le site)
      </label>

      {state.error && (
        <p className="text-sm font-medium text-red-700 bg-red-50 rounded-xl px-4 py-2.5">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
        {pending ? 'Enregistrement…' : submitLabel}
      </button>
    </form>
  );
}
