import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { ResendVerificationForm, VerifyEmailForm } from "@/components/account-forms";

export const metadata = { title: "Confirmar e-mail" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <main className="auth-shell">
    <Link href="/login" className="back-link"><ArrowLeft size={16}/> Voltar ao login</Link>
    <section className="auth-card">
      <Brand className="brand auth-brand" linked={false}/>
      <div className="auth-icon"><MailCheck size={22}/></div>
      <h1>Confirmar e-mail</h1>
      <p className="muted">Confirme o endereço para que a equipe possa analisar sua solicitação.</p>
      {token ? <VerifyEmailForm token={token}/> : <p className="form-error">Link ausente ou inválido.</p>}\n      <p className="muted">Não recebeu o e-mail ou o link expirou?</p>\n      <ResendVerificationForm/>
    </section>
  </main>;
}
