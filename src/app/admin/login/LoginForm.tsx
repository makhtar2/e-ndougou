'use client';

import { useActionState } from 'react';
import { login, LoginState } from '../actions';

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  const inputClass =
    'w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none focus:border-ocean focus:ring-2 focus:ring-ocean/15 transition-shadow';

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-ink mb-1.5">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-ink mb-1.5">
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>

      {state.error && (
        <p className="text-sm font-medium text-red-700 bg-red-50 rounded-xl px-4 py-2.5">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
        {pending ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  );
}
