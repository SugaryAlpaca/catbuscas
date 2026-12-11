"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";

type ModuleKey = "empresas" | "osint" | "validacoes" | "relatorios";
type Company = {
  cnpj?: string; razao_social?: string; nome_fantasia?: string;
  descricao_situacao_cadastral?: string; data_inicio_atividade?: string;
  cnae_fiscal_descricao?: string; municipio?: string; uf?: string;
  logradouro?: string; numero?: string; bairro?: string; cep?: string;
};

const digits = (value: string) => value.replace(/\\D/g, "");
function validCnpj(value: string) {
  const cnpj = digits(value);
  if (cnpj.length !== 14 || /^(\\d)\\1+$/.test(cnpj)) return false;
  const calc = (base: string, weights: number[]) => {
    const sum = [...base].reduce((total, n, i) => total + Number(n) * weights[i], 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const first = calc(cnpj.slice(0, 12), [5,4,3,2,9,8,7,6,5,4,3,2]);
  const second = calc(cnpj.slice(0, 12) + first, [6,5,4,3,2,9,8,7,6,5,4,3,2]);
  return cnpj.endsWith(String(first) + String(second));
}
function normalizeDomain(value: string) {
  const cleaned = value.trim().replace(/^https?:\\/\\//i, "").split("/")[0].split(":")[0].toLowerCase();
  if (!cleaned || cleaned.length > 253 || !cleaned.includes(".")) return "";
  if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,63}$/.test(cleaned)) return "";
  return cleaned;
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
  const [notes, setNotes] = useState("");
  const [reportTitle, setReportTitle] = useState("Relatório de pesquisa");
  const [message, setMessage] = useState("");

  const emailValid = useMemo(() => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email.trim()), [email]);
  const urlValid = useMemo(() => {
    try { const parsed = new URL(url.trim()); return ["http:", "https:"].includes(parsed.protocol) && !!parsed.hostname.includes("."); }
    catch { return false; }
  }, [url]);

  async function lookupCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setCompany(null); setCompanyError("");
    const clean = digits(cnpj);
    if (!validCnpj(clean)) { setCompanyError("Digite um CNPJ válido, com 14 dígitos."); return; }
    setCompanyLoading(true);
    try {
      const response = await fetch("https://brasilapi.com.br/api/cnpj/v1/" + clean, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(response.status === 404 ? "CNPJ não encontrado na fonte consultada." : "A fonte pública está indisponível ou limitou a consulta.");
      const data = await response.json() as Company;
      setCompany(data);
    } catch (error) { setCompanyError(error instanceof Error ? error.message : "Não foi possível concluir a consulta."); }
    finally { setCompanyLoading(false); }
  }

  async function lookupDomain(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setDomainInfo(null); setDomainError("");
    const clean = normalizeDomain(domain);
    if (!clean) { setDomainError("Informe um domínio válido, como exemplo.com.br."); return; }
    setDomainLoading(true);
    try {
      const response = await fetch("https://rdap.org/domain/" + encodeURIComponent(clean), { headers: { Accept: "application/rdap+json, application/json" } });
      if (!response.ok) throw new Error("Não foi possível consultar o RDAP deste domínio.");
      const data = await response.json() as Record<string, unknown>;
      setDomainInfo(data);
    } catch (error) { setDomainError(error instanceof Error ? error.message : "Falha na consulta."); }
    finally { setDomainLoading(false); }
  }

  function exportReport() {
    const text = [
      reportTitle, "=".repeat(reportTitle.length), "",
      "Gerado localmente pelo Catbuscas.",
      "Fontes e resultados devem ser conferidos antes de qualquer decisão.",
      "", notes.trim() || "Nenhuma anotação adicionada.",
    ].join("\\n");
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href; anchor.download = "relatorio-catbuscas.md"; anchor.click();
    URL.revokeObjectURL(href); setMessage("Relatório exportado.");
  }

  const rdapEvents = Array.isArray(domainInfo?.events) ? domainInfo.events as Array<{eventAction?: string; eventDate?: string}> : [];
  const rdapStatuses = Array.isArray(domainInfo?.status) ? domainInfo.status.filter((x): x is string => typeof x === "string") : [];
  const rdapNameservers = Array.isArray(domainInfo?.nameservers) ? domainInfo.nameservers as Array<{ldhName?: string}> : [];

  return <main className="dashboard-shell">
    <section className="dash-content">
      <Link className="back-link" href="/dashboard">← Voltar ao painel</Link>
      <div className="eyebrow">MÓDULO CATBUSCAS</div>
      <h1>{title}</h1>
      <p className="muted wide">{description}</p>

      {moduleKey === "empresas" && <section className="tool-panel">
        <h2>Consulta de CNPJ</h2>
        <p className="muted">Consulta informações cadastrais de pessoas jurídicas em uma API pública. Dados de sócios e outros dados pessoais não são exibidos.</p>
        <form className="tool-form" onSubmit={lookupCompany}>
          <label htmlFor="cnpj">CNPJ</label><input id="cnpj" inputMode="numeric" value={cnpj} onChange={e => setCnpj(e.target.value)} placeholder="00.000.000/0000-00" maxLength={18}/>
          <button className="button" disabled={companyLoading}>{companyLoading ? "Consultando..." : "Consultar CNPJ"}</button>
        </form>
        {companyError && <p className="form-error">{companyError}</p>}
        {company && <div className="result-grid">
          <Result label="Razão social" value={company.razao_social}/>
          <Result label="Nome fantasia" value={company.nome_fantasia}/>
          <Result label="CNPJ" value={company.cnpj}/>
          <Result label="Situação cadastral" value={company.descricao_situacao_cadastral}/>
          <Result label="Início da atividade" value={company.data_inicio_atividade}/>
          <Result label="Atividade principal" value={company.cnae_fiscal_descricao}/>
          <Result label="Município / UF" value={[company.municipio, company.uf].filter(Boolean).join(" / ")}/>
          <Result label="Endereço cadastral" value={[company.logradouro, company.numero, company.bairro, company.cep].filter(Boolean).join(", ")}/>
        </div>}
        <p className="notice">Fonte externa: BrasilAPI. A disponibilidade, atualização e exatidão dependem do provedor e do cadastro público de origem.</p>
      </section>}

      {moduleKey === "osint" && <section className="tool-panel">
        <h2>Pesquisa em fontes abertas</h2>
        <p className="muted">Ferramentas voltadas a sites e domínios, não à identificação ou investigação de pessoas.</p>
        <form className="tool-form" onSubmit={lookupDomain}>
          <label htmlFor="domain">Domínio</label><input id="domain" value={domain} onChange={e => setDomain(e.target.value)} placeholder="exemplo.com.br"/>
          <button className="button" disabled={domainLoading}>{domainLoading ? "Consultando..." : "Consultar dados RDAP"}</button>
        </form>
        {domainError && <p className="form-error">{domainError}</p>}
        {domainInfo && <div className="result-grid">
          <Result label="Domínio" value={typeof domainInfo.ldhName === "string" ? domainInfo.ldhName : domain}/>
          <Result label="Handle" value={domainInfo.handle}/>
          <Result label="Status" value={rdapStatuses.join(", ")}/>
          <Result label="Datas públicas" value={rdapEvents.map(e => [e.eventAction, e.eventDate].filter(Boolean).join(": ")).join(" · ")}/>
          <Result label="Servidores DNS" value={rdapNameservers.map(n => n.ldhName).filter(Boolean).join(", ")}/>
        </div>}
        <div className="search-links">
          <a className="button button-ghost" href={"https://www.google.com/search?q=" + encodeURIComponent(domain ? "site:" + normalizeDomain(domain) : "pesquisa em fontes públicas")} target="_blank" rel="noreferrer">Pesquisar páginas indexadas ↗</a>
          <a className="button button-ghost" href={"https://www.bing.com/search?q=" + encodeURIComponent(domain ? "site:" + normalizeDomain(domain) : "pesquisa em fontes públicas")} target="_blank" rel="noreferrer">Pesquisar no Bing ↗</a>
        </div>
        <p className="notice">RDAP mostra apenas campos técnicos selecionados. O módulo não faz varredura, exploração de sistemas, coleta de credenciais nem pesquisa de dados pessoais.</p>
      </section>}

      {moduleKey === "validacoes" && <section className="tool-panel">
        <h2>Validações básicas</h2>
        <p className="muted">Verificações de formato feitas no navegador; não confirmam titularidade, existência de conta ou situação cadastral.</p>
        <div className="tool-form">
          <label htmlFor="check-cnpj">CNPJ</label><input id="check-cnpj" value={cnpj} onChange={e => setCnpj(e.target.value)} placeholder="00.000.000/0000-00"/>
          <p className={validCnpj(cnpj) ? "form-success" : "muted"}>{cnpj ? (validCnpj(cnpj) ? "Formato e dígitos verificadores válidos." : "CNPJ inválido.") : "Digite um CNPJ para validar."}</p>
          <label htmlFor="check-email">E-mail</label><input id="check-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@empresa.com"/>
          <p className={email ? (emailValid ? "form-success" : "form-error") : "muted"}>{email ? (emailValid ? "Formato de e-mail válido." : "Formato de e-mail inválido.") : "Digite um e-mail para validar."}</p>
          <label htmlFor="check-url">URL</label><input id="check-url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://exemplo.com.br"/>
          <p className={url ? (urlValid ? "form-success" : "form-error") : "muted"}>{url ? (urlValid ? "URL HTTP/HTTPS com domínio válido." : "URL inválida. Use http:// ou https://.") : "Digite uma URL para validar."}</p>
        </div>
      </section>}

      {moduleKey === "relatorios" && <section className="tool-panel">
        <h2>Editor de relatório</h2>
        <p className="muted">Organize anotações e exporte um arquivo Markdown. O conteúdo fica no seu navegador até você exportar; não é enviado ao servidor.</p>
        <div className="tool-form">
          <label htmlFor="report-title">Título</label><input id="report-title" value={reportTitle} onChange={e => setReportTitle(e.target.value)} maxLength={100}/>
          <label htmlFor="report-notes">Anotações e fontes consultadas</label><textarea id="report-notes" rows={12} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Registre fatos verificáveis, URLs das fontes, data da consulta e limitações..."/>
          <button className="button" type="button" onClick={exportReport}>Exportar relatório (.md)</button>
          {message && <p className="form-success">{message}</p>}
        </div>
      </section>}
    </section>
  </main>;
}

function Result({ label, value }: { label: string; value: unknown }) {
  const display = typeof value === "string" || typeof value === "number" ? String(value) : "Não informado pela fonte";
  return <div className="result-item"><span>{label}</span><strong>{display || "Não informado pela fonte"}</strong></div>;
}
