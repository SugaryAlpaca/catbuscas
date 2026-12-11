import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Privacidade" };

export default async function PrivacyPage() {
  const user = await requireUser();
  return <main className="dashboard-shell">
    <AppHeader name={user.name} isAdmin={user.role === "ADMIN"}/>
    <article className="dash-content legal-content">
      <div className="eyebrow">TRANSPARÊNCIA</div>
      <h1>Privacidade e proteção de dados</h1>
      <p className="muted">Esta página é um aviso inicial de privacidade. O controlador, os contatos oficiais e os prazos definitivos devem ser preenchidos antes de abrir o serviço ao público.</p>
      <h2>Dados tratados</h2>
      <p>Podem ser tratados nome, e-mail, senha em formato criptográfico, finalidade declarada, estado da conta, sessões técnicas e registros de segurança. Senhas em texto puro não são armazenadas. Identificadores usados no limite de tentativas são protegidos por HMAC.</p>
      <h2>Finalidades</h2>
      <p>Os dados de cadastro são usados para administrar solicitações e contas. Dados técnicos são usados para autenticação, prevenção de abuso, segurança e auditoria. Consultas futuras só poderão ser ativadas com fontes autorizadas, finalidade documentada e base legal adequada.</p>
      <h2>Compartilhamento</h2>
      <p>Dados podem ser processados pelos fornecedores necessários à hospedagem, banco de dados e envio de mensagens transacionais, conforme contratos e configurações do serviço. Não se deve inserir bases vazadas, dados obtidos sem autorização ou dados pessoais sensíveis.</p>
      <h2>Retenção e direitos</h2>
      <p>Solicitações rejeitadas ou abandonadas, tokens, sessões e registros de auditoria devem ser eliminados conforme prazos internos documentados e obrigações legais. Para solicitar acesso, correção ou exclusão, use o canal oficial do controlador, que precisa ser informado pelo operador antes da publicação.</p>
      <h2>Contato do controlador</h2>
      <p>Controlador, contato de privacidade e eventual encarregado: <strong>preencher antes da produção</strong>.</p>
      <p className="muted">Este texto é um modelo técnico inicial e não substitui a definição jurídica das operações reais de tratamento.</p>
      <Link href="/dashboard" className="text-link">Voltar ao painel</Link>
    </article>
  </main>;
}
