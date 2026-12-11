"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { formatCnpj, isValidCnpj, normalizeCnpj } from "@/lib/cnpj";

type ModuleKey = "empresas" | "osint" | "validacoes" | "relatorios";
type Company = {
  cnpj?: string; razao_social?: string; nome_fantasia?: string;
  descricao_situacao_cadastral?: string; data_inicio_atividade?: string;
  cnae_fiscal_descricao?: string; municipio?: string; uf?: string;
  logradouro?: string; numero?: string; bairro?: string; cep?: string;
  natureza_juridica?: string; porte?: string; descricao_identificador_matriz_filial?: string;
};

function normalizeDomain(value: string) {
  const cleaned = value.trim().replace(/^https?:\/\//i, "").split("/")[0].split(":")[0].toLowerCase();
  if (!cleaned || cleaned.length > 253 || !cleaned.includes(".")) return "";
  if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(cleaned)) return "";
  return cleaned;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function displayDate(value: unknown) {
  if (typeof value !== "string" || !value) return "Não informado";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function ModuleWorkspace({ moduleKey, title, description }: {
  moduleKey: ModuleKey; title: string; description: string;
}) {
  const [cnpj, setCnpj] = useState("");
  const [company, setCompany] = useState<Company | null>(null);
  const [companyError, setCompanyError] = useState("");
  const [companyLoading, setCompanyLoading] = useState(false);
  const [domain, setDomain] = useState("");
  const [domainInfo, setDomainInfo] = useState<Record<string, unknown> | null>(null);
  const [domainError, setDomainError] = useState("");
  const [domainLoading, setDomainLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");
  const [cep, setCep] = useState("");
  const [reportTitle, setReportTitle] = useState("Relatório de pesquisa");
  const [summary, setSummary] = useState("");
  const [findings, setFindings] = useState("");
  const [sources, setSources] = useState("");
  const [limitations, setLimitations] = useState("");
  const [message, setMessage] = useState("");

  const normalizedCnpj = normalizeCnpj(cnpj);
  const cnpjValid = isValidCnpj(cnpj);
  const emailValid = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()), [email]);
  const urlValid = useMemo(() => {
    try {
      const parsed = new URL(url.trim());
      return ["http:", "https:"].includes(parsed.protocol) && !!parsed.hostname.includes(".") && !parsed.username && !parsed.password;
    } catch { return false; }
  }, [url]);
  const cepValid = /^\d{8}$/.test(cep.replace(/\D/g, ""));

  async function lookupCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCompany(null);
    setCompanyError("");
    const clean = normalizeCnpj(cnpj);
    if (!isValidCnpj(clean)) {
      setCompanyError("Digite um CNPJ válido (numérico ou alfanumérico), com 14 caracteres.");
      return;
    }
    setCompanyLoading(true);
    try {
      const response = await fetch("https://brasilapi.com.br/api/cnpj/v1/" + encodeURIComponent(clean), {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        if (response.status === 404) throw new Error("CNPJ não encontrado na fonte consultada.");
        if (response.status === 429 || response.status === 503) throw new Error("A fonte pública está temporariamente indisponível ou limitou as consultas. Tente novamente mais tarde.");
        throw new Error("A consulta não foi concluída pela fonte pública.");
      }
      const data = await response.json() as Company;
      setCompany(data);
    } catch (error) {
      setCompanyError(error instanceof Error && error.name === "TimeoutError"
        ? "A consulta excedeu o tempo limite. Tente novamente."
        : error instanceof Error ? error.message : "Não foi possível concluir a consulta.");
    } finally {
      setCompanyLoading(false);
    }
  }

  async function lookupDomain(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDomainInfo(null);
    setDomainError("");
    const clean = normalizeDomain(domain);
    if (!clean) {
      setDomainError("Informe um domínio válido, como exemplo.com.br.");
      return;
    }
    setDomainLoading(true);
    try {
      const response = await fetch("https://rdap.org/domain/" + encodeURIComponent(clean), {
        headers: { Accept: "application/rdap+json, application/json" },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        if (response.status === 404) throw new Error("O registro não foi localizado no RDAP.");
        throw new Error("O serviço RDAP está indisponível ou não concluiu a consulta.");
      }
      const data = await response.json() as Record<string, unknown>;
      setDomainInfo(data);
    } catch (error) {
      setDomainError(error instanceof Error && error.name === "TimeoutError"
        ? "A consulta excedeu o tempo limite. Tente novamente."
        : error instanceof Error ? error.message : "Falha na consulta.");
    } finally {
      setDomainLoading(false);
    }
  }

  function exportCompany() {
    if (!company) return;
    const safeRecord = {
      cnpj: company.cnpj ?? normalizedCnpj,
      razao_social: company.razao_social ?? "",
      nome_fantasia: company.nome_fantasia ?? "",
      situacao_cadastral: company.descricao_situacao_cadastral ?? "",
      data_inicio_atividade: company.data_inicio_atividade ?? "",
      atividade_principal: company.cnae_fiscal_descricao ?? "",
      natureza_juridica: company.natureza_juridica ?? "",
      porte: company.porte ?? "",
      matriz_ou_filial: company.descricao_identificador_matriz_filial ?? "",
      municipio: company.municipio ?? "",
      uf: company.uf ?? "",
      endereco_cadastral: [company.logradouro, company.numero, company.bairro, company.cep].filter(Boolean).join(", "),
      fonte: "BrasilAPI",
      aviso: "Dados públicos de pessoa jurídica; conferir na fonte oficial antes de decisões.",
    };
    downloadFile("consulta-empresa.json", JSON.stringify(safeRecord, null, 2), "application/json;charset=utf-8");
  }

  function exportReport() {
    const safeTitle = reportTitle.trim() || "Relatório de pesquisa";
    const text = [
      "# " + safeTitle, "",
      "Gerado localmente pelo Catbuscas.", "",
      "## Resumo", summary.trim() || "Não informado.", "",
      "## Resultados e observações", findings.trim() || "Não informado.", "",
      "## Fontes consultadas", sources.trim() || "Não informadas.", "",
      "## Limitações e pontos a confirmar", limitations.trim() || "Não informado.", "",
      "---", "Este documento reúne anotações do usuário e não representa validação independente das informações.",
    ].join("\n");
    downloadFile("relatorio-catbuscas.md", text, "text/markdown;charset=utf-8");
    setMessage("Relatório exportado. O arquivo foi gerado neste dispositivo.");
  }

  const rdapEvents = Array.isArray(domainInfo?.events)
    ? domainInfo.events as Array<{ eventAction?: string; eventDate?: string }>
    : [];
  const rdapStatuses = Array.isArray(domainInfo?.status)
    ? domainInfo.status.filter((item): item is string => typeof item === "string")
    : [];
  const rdapNameservers = Array.isArray(domainInfo?.nameservers)
    ? domainInfo.nameservers as Array<{ ldhName?: string }>
    : [];
  const domainQuery = normalizeDomain(domain);

  return <main className="dashboard-shell">
    <section className="dash-content">
      <Link className="back-link" href="/dashboard">← Voltar ao painel</Link>
      <div className="eyebrow">MÓDULO CATBUSCAS</div>
      <h1>{title}</h1>
      <p className="muted wide">{description}</p>

      {moduleKey === "empresas" && <section className="tool-panel">
        <h2>Consulta de CNPJ</h2>
        <p className="muted">Consulte dados cadastrais públicos de pessoas jurídicas. A consulta exibe apenas informações da empresa; dados de sócios, representantes, telefones e e-mails não são apresentados.</p>
        <form className="tool-form" onSubmit={lookupCompany}>
          <label htmlFor="cnpj">CNPJ</label>
          <input id="cnpj" value={cnpj} onChange={event => setCnpj(event.target.value.toUpperCase())} placeholder="00.000.000/0001-91 ou 00.000.000/E08G-12" maxLength={18} autoComplete="off" />
          {cnpj && <p className={cnpjValid ? "form-success" : "form-error"}>{cnpjValid ? "Dígitos verificadores válidos." : "Confira os 14 caracteres e os dígitos verificadores."}</p>}
          <button className="button" disabled={companyLoading || !cnpjValid}>{companyLoading ? "Consultando..." : "Consultar CNPJ"}</button>
        </form>
        {companyError && <p className="form-error" role="alert">{companyError}</p>}
        {company && <>
          <div className="result-grid">
            <Result label="Razão social" value={company.razao_social} />
            <Result label="Nome fantasia" value={company.nome_fantasia} />
            <Result label="CNPJ" value={formatCnpj(company.cnpj ?? normalizedCnpj)} />
            <Result label="Situação cadastral" value={company.descricao_situacao_cadastral} />
            <Result label="Início da atividade" value={displayDate(company.data_inicio_atividade)} />
            <Result label="Atividade principal" value={company.cnae_fiscal_descricao} />
            <Result label="Natureza jurídica" value={company.natureza_juridica} />
            <Result label="Porte" value={company.porte} />
            <Result label="Tipo de estabelecimento" value={company.descricao_identificador_matriz_filial} />
            <Result label="Município / UF" value={[company.municipio, company.uf].filter(Boolean).join(" / ")} />
            <Result label="Endereço cadastral" value={[company.logradouro, company.numero, company.bairro, company.cep].filter(Boolean).join(", ")} />
          </div>
          <div className="search-links">
            <button className="button button-ghost" type="button" onClick={exportCompany}>Exportar dados exibidos (.json)</button>
          </div>
        </>}
        <p className="notice">Fonte: BrasilAPI, que consulta dados cadastrais públicos. A disponibilidade, atualização e exatidão dependem do provedor e da base de origem. Confira informações relevantes nos canais oficiais.</p>
      </section>}

      {moduleKey === "osint" && <section className="tool-panel">
        <h2>Pesquisa técnica de domínios</h2>
        <p className="muted">Consulte informações técnicas públicas de um domínio e abra pesquisas de páginas publicamente indexadas. Não é uma ferramenta de investigação de pessoas.</p>
        <form className="tool-form" onSubmit={lookupDomain}>
          <label htmlFor="domain">Domínio</label>
          <input id="domain" value={domain} onChange={event => setDomain(event.target.value)} placeholder="exemplo.com.br" autoComplete="off" />
          <button className="button" disabled={domainLoading}>{domainLoading ? "Consultando..." : "Consultar dados RDAP"}</button>
        </form>
        {domainError && <p className="form-error" role="alert">{domainError}</p>}
        {domainInfo && <>
          <div className="result-grid">
            <Result label="Domínio" value={typeof domainInfo.ldhName === "string" ? domainInfo.ldhName : domainQuery} />
            <Result label="Identificador RDAP" value={domainInfo.handle} />
            <Result label="Situação técnica" value={rdapStatuses.join(", ")} />
            <Result label="Eventos do registro" value={rdapEvents.map(item => [item.eventAction, displayDate(item.eventDate)].filter(Boolean).join(": ")).join(" · ")} />
            <Result label="Servidores DNS" value={rdapNameservers.map(item => item.ldhName).filter(Boolean).join(", ")} />
          </div>
          <p className="muted">Os dados refletem o registro publicado pelo operador RDAP consultado e podem estar incompletos ou desatualizados.</p>
        </>}
        <div className="search-links">
          <a className="button button-ghost" href={"https://www.google.com/search?q=" + encodeURIComponent(domainQuery ? "site:" + domainQuery : "pesquisa em fontes públicas")} target="_blank" rel="noreferrer">Pesquisar páginas no Google ↗</a>
          <a className="button button-ghost" href={"https://www.bing.com/search?q=" + encodeURIComponent(domainQuery ? "site:" + domainQuery : "pesquisa em fontes públicas")} target="_blank" rel="noreferrer">Pesquisar páginas no Bing ↗</a>
        </div>
        <p className="notice">O módulo não faz varredura de portas, testes de invasão, exploração, coleta de credenciais ou pesquisa de dados pessoais.</p>
      </section>}

      {moduleKey === "validacoes" && <section className="tool-panel">
        <h2>Validações de formato</h2>
        <p className="muted">As verificações são executadas localmente no navegador. Elas não confirmam titularidade, existência de conta, situação cadastral ou entregabilidade.</p>
        <div className="tool-form">
          <label htmlFor="check-cnpj">CNPJ numérico ou alfanumérico</label>
          <input id="check-cnpj" value={cnpj} onChange={event => setCnpj(event.target.value.toUpperCase())} placeholder="00.000.000/0001-91 ou 00.000.000/E08G-12" maxLength={18} />
          <p className={cnpj ? (cnpjValid ? "form-success" : "form-error") : "muted"}>{cnpj ? (cnpjValid ? "CNPJ com estrutura e dígitos verificadores válidos." : "CNPJ inválido.") : "Digite um CNPJ para validar."}</p>
          <label htmlFor="check-email">E-mail</label>
          <input id="check-email" type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="nome@empresa.com" />
          <p className={email ? (emailValid ? "form-success" : "form-error") : "muted"}>{email ? (emailValid ? "Formato básico de e-mail válido." : "Formato de e-mail inválido.") : "Digite um e-mail para validar."}</p>
          <label htmlFor="check-url">URL</label>
          <input id="check-url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://exemplo.com.br" />
          <p className={url ? (urlValid ? "form-success" : "form-error") : "muted"}>{url ? (urlValid ? "URL HTTP/HTTPS com domínio válido." : "URL inválida. Use http:// ou https://.") : "Digite uma URL para validar."}</p>
          <label htmlFor="check-cep">CEP</label>
          <input id="check-cep" inputMode="numeric" value={cep} onChange={event => setCep(event.target.value)} placeholder="00000-000" maxLength={9} />
          <p className={cep ? (cepValid ? "form-success" : "form-error") : "muted"}>{cep ? (cepValid ? "CEP com 8 dígitos." : "CEP deve conter 8 números.") : "Digite um CEP para validar."}</p>
        </div>
      </section>}

      {moduleKey === "relatorios" && <section className="tool-panel">
        <h2>Editor de relatório</h2>
        <p className="muted">Monte um relatório organizado, registre as fontes e exporte em Markdown. O conteúdo não é enviado ao servidor nem salvo automaticamente.</p>
        <div className="tool-form">
          <label htmlFor="report-title">Título</label>
          <input id="report-title" value={reportTitle} onChange={event => setReportTitle(event.target.value)} maxLength={100} />
          <label htmlFor="report-summary">Resumo e objetivo</label>
          <textarea id="report-summary" rows={3} value={summary} onChange={event => setSummary(event.target.value)} placeholder="Descreva o objetivo e o escopo da pesquisa..." />
          <label htmlFor="report-findings">Resultados e observações</label>
          <textarea id="report-findings" rows={7} value={findings} onChange={event => setFindings(event.target.value)} placeholder="Registre apenas fatos verificáveis e diferencie fatos de hipóteses..." />
          <label htmlFor="report-sources">Fontes consultadas (URLs e datas)</label>
          <textarea id="report-sources" rows={4} value={sources} onChange={event => setSources(event.target.value)} placeholder="https://... — consultado em DD/MM/AAAA" />
          <label htmlFor="report-limitations">Limitações e pontos a confirmar</label>
          <textarea id="report-limitations" rows={3} value={limitations} onChange={event => setLimitations(event.target.value)} placeholder="Registre lacunas, limitações das fontes e informações não confirmadas..." />
          <button className="button" type="button" onClick={exportReport}>Exportar relatório (.md)</button>
          {message && <p className="form-success" role="status">{message}</p>}
        </div>
      </section>}
    </section>
  </main>;
}

function Result({ label, value }: { label: string; value: unknown }) {
  const display = typeof value === "string" || typeof value === "number" ? String(value) : "Não informado pela fonte";
  return <div className="result-item"><span>{label}</span><strong>{display || "Não informado pela fonte"}</strong></div>;
}
