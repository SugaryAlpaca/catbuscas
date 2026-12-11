"use client";

import { useActionState } from "react";
import { changePasswordAction, requestPasswordResetAction, requestVerificationEmailAction, resetPasswordAction, verifyEmailAction } from "@/app/actions/account";
import type { FormState } from "@/lib/validation";

const initial: FormState = {};

function Result({ state }: { state: FormState }) {
  if (!state.message) return null;
  return <p className={state.ok ? "form-success" : "form-error"} role="status">{state.message}</p>;
}

export function RequestPasswordResetForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, initial);
  return <form className="auth-form" action={action}>
    <label htmlFor="email">E-mail da conta</label>
    <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
    <Result state={state}/>
    <button className="button full" disabled={pending}>{pending ? "Enviando..." : "Enviar link de recuperação"}</button>
  </form>;
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return <form className="auth-form" action={action}>
    <input type="hidden" name="token" value={token}/>
    <label htmlFor="password">Nova senha</label>
    <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
    <label htmlFor="confirmPassword">Confirmar nova senha</label>
    <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
    <Result state={state}/>
    <button className="button full" disabled={pending}>{pending ? "Salvando..." : "Redefinir senha"}</button>
  </form>;
}

export function VerifyEmailForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(verifyEmailAction, initial);
  return <form className="auth-form" action={action}>
    <input type="hidden" name="token" value={token}/>
    <Result state={state}/>
    <button className="button full" disabled={pending}>{pending ? "Confirmando..." : "Confirmar e-mail"}</button>
  </form>;
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  return <form className="auth-form" action={action}>
    <label htmlFor="currentPassword">Senha atual</label>
    <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
    <label htmlFor="password">Nova senha</label>
    <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
    <label htmlFor="confirmPassword">Confirmar nova senha</label>
    <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
    <Result state={state}/>
    <button className="button full" disabled={pending}>{pending ? "Atualizando..." : "Alterar senha"}</button>
  </form>;
}

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(requestVerificationEmailAction, initial);
  return <form className="auth-form" action={action}>
    <label htmlFor="resend-email">E-mail cadastrado</label>
    <input id="resend-email" name="email" type="email" autoComplete="email" maxLength={254} required />
    <Result state={state}/>
    <button className="button button-ghost full" disabled={pending}>{pending ? "Enviando..." : "Reenviar confirmação"}</button>
  </form>;
}
