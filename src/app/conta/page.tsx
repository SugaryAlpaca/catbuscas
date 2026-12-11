import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { ChangePasswordForm } from "@/components/account-forms";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Segurança da conta" };

export default async function AccountPage() {
  const user = await requireUser();
  return <main className="dashboard-shell">
    <AppHeader name={user.name} isAdmin={user.role === "ADMIN"}/>
    <section className="dash-content">
      <Link href="/dashboard" className="back-link"><ArrowLeft size={16}/> Voltar ao painel</Link>
      <div className="eyebrow">CONTA</div>
      <h1>Segurança</h1>
      <p className="muted">Altere sua senha. Por segurança, as outras sessões serão encerradas.</p>
      <div className="auth-card wide">
        <div className="auth-icon"><KeyRound size={22}/></div>
        <h2>Alterar senha</h2>
        <ChangePasswordForm/>
      </div>
    </section>
  </main>;
}
