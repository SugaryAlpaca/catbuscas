import "server-only";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] ?? char);
}

export async function sendAccountEmail(input: { to: string; subject: string; text: string; html: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new Error("E-mail transacional não configurado (RESEND_API_KEY/EMAIL_FROM).");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text, html: input.html }),
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.text();
    console.error("transactional email provider rejected request", response.status, body.slice(0, 500));
    throw new Error("Não foi possível enviar o e-mail de confirmação.");
  }
}

export function accountEmailTemplate(name: string, url: string, purpose: "verify" | "reset") {
  const safeName = escapeHtml(name);
  const title = purpose === "verify" ? "Confirme seu e-mail" : "Redefina sua senha";
  const instruction = purpose === "verify"
    ? "Confirme que este endereço de e-mail pertence a você."
    : "Recebemos uma solicitação para redefinir a senha da sua conta.";
  const expiry = purpose === "verify" ? "O link expira em 24 horas." : "O link expira em 30 minutos.";
  return {
    subject: `${title} — Catbuscas`,
    text: `Olá, ${name}. ${instruction}\n\nAcesse: ${url}\n\n${expiry} Se você não solicitou, ignore esta mensagem.`,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#172033"><h2>${title}</h2><p>Olá, ${safeName}.</p><p>${instruction}</p><p><a href="${url}">Continuar</a></p><p>${expiry} Se você não solicitou, ignore esta mensagem.</p></div>`,
  };
}
