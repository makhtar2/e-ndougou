'use client';

import { useActionState } from 'react';
import { changePassword, ChangePasswordState } from '../actions';

const initialState: ChangePasswordState = {};

export default function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, initialState);

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15 transition-shadow';

  return (
    <form action={formAction} className="space-y-4 max-w-sm">
      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-ink mb-1.5">
          Nouveau mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="confirmation" className="block text-sm font-semibold text-ink mb-1.5">
          Confirmer le mot de passe
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
      </div>

      {state.error && (
        <p className="text-sm font-medium text-red-700 bg-red-50 rounded-xl px-4 py-2.5">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="text-sm font-medium text-ocean bg-lagoon-soft rounded-xl px-4 py-2.5">
          Mot de passe mis à jour.
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
        {pending ? 'Enregistrement…' : 'Changer le mot de passe'}
      </button>
    </form>
  );
}
