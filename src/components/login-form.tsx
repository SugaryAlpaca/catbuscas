"use client";

import { startTransition, useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";

const initial: FormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);
  return (
    <form
      className="auth-form"
      // Submissão manual: o `action={fn}` do React 19 limpa todos os campos após cada resposta,
      // o que apagaria o e-mail digitado a cada erro de login.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" placeholder="voce@exemplo.com" autoComplete="email" required />
      <label htmlFor="password">Senha</label>
      <input id="password" name="password" type="password" placeholder="Sua senha" autoComplete="current-password" required />
      {state.message && <p className="form-error" role="alert">{state.message}</p>}\n      <p className="auth-bottom"><a href="/esqueci-senha">Esqueci minha senha</a></p>
      <button className="button full" type="submit" disabled={pending}>
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
