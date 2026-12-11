import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { ResetPasswordForm } from "@/components/account-forms";

export const metadata = { title: "Redefinir senha" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <main className="auth-shell">
    <Link href="/login" className="back-link"><ArrowLeft size={16}/> Voltar ao login</Link>
    <section className="auth-card">
      <Brand className="brand auth-brand" linked={false}/>
      <div className="auth-icon"><KeyRound size={22}/></div>
      <h1>Nova senha</h1>
      <p className="muted">O link é válido por 30 minutos e só pode ser usado uma vez.</p>
      {token ? <ResetPasswordForm token={token}/> : <p className="form-error">Link ausente. Solicite uma nova recuperação.</p>}
    </section>
  </main>;
}
