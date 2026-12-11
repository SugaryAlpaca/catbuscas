import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { RequestPasswordResetForm } from "@/components/account-forms";

export const metadata = { title: "Recuperar senha" };

export default function ForgotPasswordPage() {
  return <main className="auth-shell">
    <Link href="/login" className="back-link"><ArrowLeft size={16}/> Voltar ao login</Link>
    <section className="auth-card">
      <Brand className="brand auth-brand" linked={false}/>
      <div className="auth-icon"><KeyRound size={22}/></div>
      <h1>Recuperar senha</h1>
      <p className="muted">Informe o e-mail cadastrado. Se houver uma conta elegível, enviaremos um link temporário.</p>
      <RequestPasswordResetForm/>
    </section>
  </main>;
}
