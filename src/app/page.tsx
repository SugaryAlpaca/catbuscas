import Link from "next/link";
import { Brand } from "@/components/brand";
import { APP_NAME } from "@/lib/config";
import { ArrowUpRight, ShieldCheck, Search, Building2, Globe2, FileText } from "lucide-react";

const modules = [
  { icon: Building2, title: "Empresas", desc: "Informações empresariais e cadastros públicos." },
  { icon: Globe2, title: "OSINT", desc: "Pesquisa em sites, domínios e fontes abertas." },
  { icon: Search, title: "Validações", desc: "Verificações técnicas e dados fornecidos com autorização." },
  { icon: FileText, title: "Relatórios", desc: "Organização e exportação dos resultados permitidos." }
];

export default function Home() {
  return (
    <main className="landing">
      <nav className="topbar">
        <Brand />
        <div className="nav-actions"><span className="status"><i /> Acesso controlado</span><Link className="button button-small" href="/login">Entrar <ArrowUpRight size={15}/></Link></div>
      </nav>
      <section className="hero">
        <div className="eyebrow"><ShieldCheck size={15}/> INTELLIGENCE PLATFORM</div>
        <h1>Informação organizada.<br/><span>Decisões mais claras.</span></h1>
        <p className="hero-copy">Uma plataforma para consultar fontes autorizadas, organizar informações públicas e gerar relatórios com responsabilidade.</p>
        <div className="hero-actions"><Link className="button" href="/login">Acessar plataforma <ArrowUpRight size={17}/></Link><Link className="text-link" href="/solicitar-acesso">Solicitar acesso</Link></div>
        <div className="trust-line"><ShieldCheck size={15}/> Acesso mediante aprovação • Privacidade desde a concepção</div>
      </section>
      <section className="modules">
        <div className="section-heading"><div><div className="eyebrow">AMBIENTE DE TRABALHO</div><h2>Módulos da plataforma</h2></div><span className="muted">Estrutura inicial</span></div>
        <div className="module-grid">{modules.map(({icon: Icon, title, desc}) => <article className="module-card" key={title}><div className="module-icon"><Icon size={20}/></div><h3>{title}</h3><p>{desc}</p><span className="coming">DISPONÍVEL APÓS LOGIN</span></article>)}</div>
      </section>
      <footer><span>{APP_NAME} © {new Date().getFullYear()}</span><span>Uso responsável de dados • Segurança • Transparência · <Link href="/privacidade">Privacidade</Link></span></footer>
    </main>
  );
}
