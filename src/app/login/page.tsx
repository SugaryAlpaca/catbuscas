import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Entrar" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <main className="auth-shell">
      <Link href="/" className="back-link"><ArrowLeft size={16}/> Voltar ao início</Link>
      <section className="auth-card">
        <Brand className="brand auth-brand" linked={false} />
        <div className="auth-icon"><LockKeyhole size={22}/></div>
        <h1>Entrar na plataforma</h1>
        <p className="muted">Acesso disponível somente para contas aprovadas.</p>
        <LoginForm />
        <div className="notice"><ShieldCheck size={17}/><span>O acesso é liberado somente após aprovação administrativa.</span></div>
        <p className="auth-bottom">Ainda não tem acesso? <Link href="/solicitar-acesso">Solicitar cadastro</Link></p>
      </section>
    </main>
  );
}
