import { Building2, Globe2, FileText, ShieldCheck, ArrowUpRight, Search, IdCard, UserRoundSearch, CarFront } from "lucide-react";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Dashboard" };

const items = [
  { href: "/dashboard/empresas", icon: Building2, title: "Empresas", desc: "Consulta cadastral de CNPJs em fonte pública." },
  { href: "/dashboard/osint", icon: Globe2, title: "OSINT", desc: "Pesquisa aberta de sites e informações técnicas de domínios." },
  { href: "/dashboard/validacoes", icon: ShieldCheck, title: "Validações", desc: "Validação de CNPJ, e-mail e URL." },
  { href: "/dashboard/relatorios", icon: FileText, title: "Relatórios", desc: "Organize anotações e exporte resultados." },
  { href: "/dashboard/cpf", icon: IdCard, title: "CPF", desc: "Validação local de formato e dígitos verificadores." },
  { href: "/dashboard/nome", icon: UserRoundSearch, title: "Nome", desc: "Pesquisa institucional em páginas oficiais abertas." },
  { href: "/dashboard/placa", icon: CarFront, title: "Placa", desc: "Validação do padrão de placas e canais oficiais." }
];

export default async function DashboardPage() {
  const user = await requireUser();
  return (
    <main className="dashboard-shell">
      <AppHeader name={user.name} isAdmin={user.role === "ADMIN"} />
      <section className="dash-content">
        <div className="eyebrow">VISÃO GERAL</div>
        <h1>Dashboard</h1>
        <p className="muted">Olá, {user.name}. Selecione uma ferramenta para começar.</p>
        <div className="dash-grid">{items.map(({href, icon: Icon, title, desc}) => <Link className="module-card module-link" href={href} key={title}><div className="module-icon"><Icon size={20}/></div><h3>{title}</h3><p>{desc}</p><span className="module-open">ABRIR MÓDULO <ArrowUpRight size={13}/></span></Link>)}</div>
        <p className="notice"><Search size={15}/> Use as ferramentas apenas com fontes públicas, finalidade legítima e respeito à privacidade e aos termos de cada serviço. CPF e placa não consultam dados de titular; o módulo Nome pesquisa somente organizações e entidades.</p>
      </section>
    </main>
  );
}
