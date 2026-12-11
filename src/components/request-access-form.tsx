"use client";

import { startTransition, useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { requestAccessAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";

const initial: FormState = {};

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="field-error">{errors[0]}</p> : null;
}

export function RequestAccessForm() {
  const [state, action, pending] = useActionState(requestAccessAction, initial);

  if (state.ok) {
    return (
      <div className="notice success" role="status">
        <CheckCircle2 size={17} />
        <span>{state.message}</span>
      </div>
    );
  }

  const e = state.fieldErrors ?? {};
  return (
    <form
      className="auth-form"
      // Submissão manual: o `action={fn}` do React 19 limpa todos os campos após cada resposta,
      // fazendo o usuário perder o que digitou quando há erro de validação.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <label htmlFor="name">Nome</label>
      <input id="name" name="name" type="text" placeholder="Seu nome" autoComplete="name" required maxLength={120} />
      <FieldError errors={e.name} />
      <label htmlFor="request-email">E-mail</label>
      <input id="request-email" name="email" type="email" placeholder="voce@exemplo.com" autoComplete="email" required maxLength={254} />
      <FieldError errors={e.email} />
      <label htmlFor="purpose">Finalidade de uso</label>
      <textarea id="purpose" name="purpose" rows={4} placeholder="Descreva brevemente para que pretende utilizar a plataforma." required minLength={20} maxLength={1000} />
      <FieldError errors={e.purpose} />
      <label htmlFor="new-password">Senha</label>
      <input id="new-password" name="password" type="password" placeholder="Mínimo de 12 caracteres" autoComplete="new-password" required minLength={12} maxLength={128} />
      <FieldError errors={e.password} />
      <label htmlFor="confirm-password">Confirmar senha</label>
      <input id="confirm-password" name="confirmPassword" type="password" placeholder="Repita a senha" autoComplete="new-password" required minLength={12} maxLength={128} />
      <FieldError errors={e.confirmPassword} />
      {state.message && <p className="form-error" role="alert">{state.message}</p>}
      <button className="button full" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Enviar solicitação"}
      </button>
    </form>
  );
}
