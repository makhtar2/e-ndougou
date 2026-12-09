'use client';

import { useActionState } from 'react';
import { Realisation } from '@/data/realisations';
import { RealisationFormState } from './actions';

type RealisationAction = (
  state: RealisationFormState,
  formData: FormData,
) => Promise<RealisationFormState>;

interface Props {
  action: RealisationAction;
  defaultValues?: Realisation;
  defaultPosition?: number;
  submitLabel: string;
}

const initialState: RealisationFormState = {};

export default function RealisationForm({ action, defaultValues, defaultPosition, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15 transition-shadow';
  const labelClass = 'block text-sm font-semibold text-ink mb-1.5';

  return (
    <form action={formAction} className="space-y-4 max-w-xl">
      <div>
        <label htmlFor="titre" className={labelClass}>Titre</label>
        <input id="titre" name="titre" required defaultValue={defaultValues?.titre} className={inputClass} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="culture" className={labelClass}>Culture</label>
          <input id="culture" name="culture" defaultValue={defaultValues?.culture} className={inputClass} />
        </div>
        <div>
          <label htmlFor="surface" className={labelClass}>Surface</label>
          <input id="surface" name="surface" placeholder="0,5 ha" defaultValue={defaultValues?.surface} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="technique" className={labelClass}>Technique</label>
        <input id="technique" name="technique" defaultValue={defaultValues?.technique} className={inputClass} />
      </div>

      <div>
        <label htmlFor="resultats" className={labelClass}>Résultats</label>
        <input id="resultats" name="resultats" defaultValue={defaultValues?.resultats} className={inputClass} />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description</label>
        <textarea id="description" name="description" rows={3} defaultValue={defaultValues?.description} className={inputClass} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="image" className={labelClass}>Image</label>
          <input id="image" name="image" placeholder="/realisations/piment.svg" defaultValue={defaultValues?.image} className={inputClass} />
        </div>
        <div>
          <label htmlFor="icon" className={labelClass}>
            Icône <span className="text-ink-faint font-normal">(Material Symbols)</span>
          </label>
          <input id="icon" name="icon" placeholder="grass" defaultValue={defaultValues?.icon} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="position" className={labelClass}>Ordre d&apos;affichage</label>
        <input id="position" name="position" type="number" step={1} defaultValue={defaultPosition ?? 0} className={inputClass} />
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
