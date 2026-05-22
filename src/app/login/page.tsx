"use client";

import { useFormState, useFormStatus } from "react-dom";
import { loginAction } from "./actions";

const initialState: { error: string | null } = { error: null };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-12 rounded-xl bg-accent text-bg font-semibold hover:bg-accent-hover disabled:opacity-60 disabled:cursor-not-allowed transition"
    >
      {pending ? "Entrando…" : "Entrar"}
    </button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useFormState(loginAction, initialState);

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 safe-top safe-bottom">
      <div className="w-full max-w-mobile flex flex-col gap-8">
        <div className="flex flex-col items-center gap-3">
          <div className="size-14 rounded-2xl bg-accent flex items-center justify-center">
            <span className="text-bg font-bold text-2xl">M</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Macrox</h1>
        </div>

        <form action={formAction} className="card p-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-wider text-text-muted">
              Email
            </span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              className="h-12 px-3 rounded-xl bg-surface-2 border border-border text-text-primary focus:outline-none focus:border-accent"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-wider text-text-muted">
              Contraseña
            </span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-12 px-3 rounded-xl bg-surface-2 border border-border text-text-primary focus:outline-none focus:border-accent"
            />
          </label>

          {state.error ? (
            <p className="text-danger text-sm">{state.error}</p>
          ) : null}

          <SubmitButton />
        </form>
      </div>
    </main>
  );
}
