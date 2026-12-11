import Link from "next/link";
import { ArrowLeft, UserPlus, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { RequestAccessForm } from "@/components/request-access-form";

export const metadata = { title: "Solicitar acesso" };

export default function RequestAccessPage() {
  return (
    <main className="auth-shell">
      <Link href="/" className="back-link"><ArrowLeft size={16}/> Voltar ao início</Link>
      <section className="auth-card">
        <Brand className="brand auth-brand" linked={false} />
        <div className="auth-icon"><UserPlus size={22}/></div>
        <h1>Solicitar acesso</h1>
        <p className="muted">Envie uma solicitação. A equipe administrativa avaliará o cadastro.</p>
        <RequestAccessForm />
        <p className="muted">Ao solicitar acesso, consulte nosso <Link href="/privacidade">aviso de privacidade</Link>.</p>
        <div className="notice"><ShieldCheck size={17}/><span>Não envie documentos pessoais ou dados sensíveis neste formulário.</span></div>
        <p className="auth-bottom">Já possui conta? <Link href="/login">Entrar</Link></p>
      </section>
    </main>
  );
}
