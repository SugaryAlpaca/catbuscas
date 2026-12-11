"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, ShieldCheck, CarFront, IdCard, Building2, ExternalLink } from "lucide-react";

function digits(value: string) { return value.replace(/\D/g, ""); }
function validCpf(value: string) {
  const cpf = digits(value);
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const calc = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return calc(9) === Number(cpf[9]) && calc(10) === Number(cpf[10]);
}
function formatCpf(value: string) {
  return digits(value).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}
function normalizePlate(value: string) { return value.toUpperCase().replace(/[^A-Z0-9]/g, ""); }
function isValidPlate(value: string) {
  const plate = normalizePlate(value);
  return /^[A-Z]{3}\d{4}$/.test(plate) || /^[A-Z]{3}\d[A-Z]\d{2}$/.test(plate);
}

export function SafeLookupWorkspace({ kind }: { kind: "cpf" | "nome" | "placa" }) {
  const [cpf, setCpf] = useState("");
  const [name, setName] = useState("");
  const [plate, setPlate] = useState("");
  const cpfIsValid = useMemo(() => validCpf(cpf), [cpf]);
  const plateIsValid = useMemo(() => isValidPlate(plate), [plate]);
  const cleanName = name.trim().replace(/\s+/g, " ");
  const nameSearchUrl = "https://www.google.com/search?q=" + encodeURIComponent(cleanName + " site:gov.br");
  const config = {
    cpf: { title: "Consulta de CPF", description: "Validação local do formato e dos dígitos verificadores do CPF." },
    nome: { title: "Pesquisa por nome institucional", description: "Pesquisa de empresas, órgãos, entidades e projetos em páginas oficiais abertas." },
    placa: { title: "Consulta de placa", description: "Validação do padrão de placa brasileira e acesso a canais oficiais para consultar seus próprios veículos." },
  }[kind];
  return <main className="dashboard-shell"><section className="dash-content">
    <Link className="back-link" href="/dashboard"><ArrowLeft size={15}/> Voltar ao painel</Link>
    <div className="eyebrow">MÓDULO CATBUSCAS</div><h1>{config.title}</h1><p className="muted wide">{config.description}</p>
    {kind === "cpf" && <section className="tool-panel"><div className="module-icon"><IdCard size={20}/></div><h2>Validador de CPF</h2><p className="muted">A verificação acontece somente neste navegador. O CPF digitado não é enviado, armazenado ou pesquisado em bases externas. Um CPF válido no cálculo não comprova que exista ou identifica seu titular.</p><div className="tool-form"><label htmlFor="cpf-input">CPF</label><input id="cpf-input" inputMode="numeric" autoComplete="off" maxLength={14} placeholder="000.000.000-00" value={cpf} onChange={event => setCpf(formatCpf(event.target.value))}/>{cpf && <p className={cpfIsValid ? "form-success" : "form-error"} role="status">{cpfIsValid ? "Estrutura e dígitos verificadores válidos." : "CPF incompleto ou com dígitos verificadores inválidos."}</p>}<button className="button button-ghost" type="button" onClick={() => setCpf("")}>Limpar campo</button></div><p className="notice"><ShieldCheck size={15}/> Não há consulta de nome, endereço, telefone, parentesco ou qualquer dado de titular.</p></section>}
    {kind === "nome" && <section className="tool-panel"><div className="module-icon"><Building2 size={20}/></div><h2>Pesquisa em fontes institucionais</h2><p className="muted">Use este módulo para localizar páginas oficiais sobre empresas, órgãos públicos, organizações e projetos. Ele não pesquisa pessoas físicas, dados de contato privados ou informações de titularidade.</p><form className="tool-form" onSubmit={event => { event.preventDefault(); if (cleanName) window.open(nameSearchUrl, "_blank", "noopener,noreferrer"); }}><label htmlFor="name-input">Nome da empresa, órgão ou entidade</label><input id="name-input" value={name} onChange={event => setName(event.target.value)} maxLength={120} placeholder="Ex.: Instituto Brasileiro do Meio Ambiente" autoComplete="off"/><button className="button" type="submit" disabled={!cleanName}><Search size={15}/> Pesquisar em páginas gov.br</button></form><p className="notice"><ShieldCheck size={15}/> Confira o contexto, a data e a fonte original. Resultados de busca não comprovam identidade, vínculo ou responsabilidade de uma pessoa.</p></section>}
    {kind === "placa" && <section className="tool-panel"><div className="module-icon"><CarFront size={20}/></div><h2>Validador de placa</h2><p className="muted">Verifica apenas se o texto corresponde ao padrão antigo ou Mercosul. Não consulta proprietário, endereço, histórico de circulação, multas ou dados restritos.</p><div className="tool-form"><label htmlFor="plate-input">Placa</label><input id="plate-input" value={plate} onChange={event => setPlate(normalizePlate(event.target.value).slice(0, 7))} maxLength={7} placeholder="ABC1D23" autoComplete="off"/>{plate && <p className={plateIsValid ? "form-success" : "form-error"} role="status">{plateIsValid ? "Formato reconhecido (padrão antigo ou Mercosul)." : "Formato incompleto ou inválido."}</p>}<button className="button button-ghost" type="button" onClick={() => setPlate("")}>Limpar campo</button></div><div className="search-links"><a className="button" href="https://portalservicos.senatran.serpro.gov.br/" target="_blank" rel="noreferrer">Portal oficial Senatran <ExternalLink size={14}/></a><a className="button button-ghost" href="https://www.gov.br/pt-br/servicos/consultar-online-os-dados-de-seus-veiculos" target="_blank" rel="noreferrer">Consultar seus veículos no gov.br <ExternalLink size={14}/></a></div><p className="notice"><ShieldCheck size={15}/> Para informações individualizadas, utilize os serviços oficiais autenticados e somente sobre veículos que você tem autorização para consultar.</p></section>}
  </section></main>;
}
