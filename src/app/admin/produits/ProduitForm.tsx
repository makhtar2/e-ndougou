'use client';

import { useActionState } from 'react';
import { CATEGORIES, Produit } from '@/data/produits';
import { ProduitFormState } from './actions';

type ProduitAction = (state: ProduitFormState, formData: FormData) => Promise<ProduitFormState>;

interface Props {
  action: ProduitAction;
  defaultValues?: Produit;
  defaultPosition?: number;
  submitLabel: string;
}

const initialState: ProduitFormState = {};

export default function ProduitForm({ action, defaultValues, defaultPosition, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15 transition-shadow';
  const labelClass = 'block text-sm font-semibold text-ink mb-1.5';

  return (
    <form action={formAction} className="space-y-4 max-w-xl">
      <div>
        <label htmlFor="nom" className={labelClass}>Nom</label>
        <input id="nom" name="nom" required defaultValue={defaultValues?.nom} className={inputClass} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="categorie" className={labelClass}>Catégorie</label>
          <select
            id="categorie"
            name="categorie"
            defaultValue={defaultValues?.categorie ?? CATEGORIES[0]}
            className={inputClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="prix" className={labelClass}>Prix (FCFA)</label>
          <input
            id="prix"
            name="prix"
            type="number"
            min={0}
            step={1}
            required
            defaultValue={defaultValues?.prix}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="unite" className={labelClass}>Unité</label>
          <input
            id="unite"
            name="unite"
            placeholder="sachet de 10 g"
            defaultValue={defaultValues?.unite}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="image" className={labelClass}>Image</label>
          <input
            id="image"
            name="image"
            placeholder="/produits/mangue.jpg"
            defaultValue={defaultValues?.image}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={defaultValues?.description}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div>
          <label htmlFor="position" className={labelClass}>
            Ordre d&apos;affichage
          </label>
          <input
            id="position"
            name="position"
            type="number"
            step={1}
            defaultValue={defaultPosition ?? 0}
            className={inputClass}
          />
        </div>
        <label className="flex items-center gap-2.5 text-sm font-medium text-ink pb-3">
          <input
            type="checkbox"
            name="disponible"
            defaultChecked={defaultValues?.disponible ?? true}
            className="w-4 h-4 rounded accent-ocean"
          />
          Disponible à la vente
        </label>
      </div>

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
