import { Building2, Globe2, FileText } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Dashboard" };

const items = [
  { icon: Building2, title: "Empresas", desc: "Consultas em cadastros empresariais públicos." },
  { icon: Globe2, title: "OSINT", desc: "Pesquisa em fontes abertas e domínios." },
  { icon: FileText, title: "Relatórios", desc: "Relatórios e histórico de atividades." }
];

export default async function DashboardPage() {
  const user = await requireUser();
  return (
    <main className="dashboard-shell">
      <AppHeader name={user.name} isAdmin={user.role === "ADMIN"} />
      <section className="dash-content">
        <div className="eyebrow">VISÃO GERAL</div>
        <h1>Dashboard</h1>
        <p className="muted">Olá, {user.name}. Os módulos abaixo ainda não foram implementados.</p>
        <div className="dash-grid">{items.map(({icon: Icon, title, desc}) => <article className="module-card" key={title}><div className="module-icon"><Icon size={20}/></div><h3>{title}</h3><p>{desc}</p><span className="coming">EM BREVE</span></article>)}</div>
      </section>
    </main>
  );
}
