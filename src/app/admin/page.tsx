import { Check, X, Ban } from "lucide-react";
import { approveUserAction, rejectUserAction, suspendUserAction } from "@/app/actions/admin";
import { AppHeader } from "@/components/app-header";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Administração" };

const dateFmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });
const statusLabel = { PENDING: "Pendente", APPROVED: "Aprovado", REJECTED: "Rejeitado", SUSPENDED: "Suspenso" } as const;

function UserIdField({ id }: { id: string }) {
  return <input type="hidden" name="userId" value={id} />;
}

export default async function AdminPage() {
  const admin = await requireAdmin();
  const [pending, others] = await Promise.all([
    db.user.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, purpose: true, emailVerifiedAt: true, createdAt: true } }),
    db.user.findMany({ where: { status: { not: "PENDING" } }, orderBy: { updatedAt: "desc" }, take: 50, select: { id: true, name: true, email: true, role: true, status: true, updatedAt: true } }),
  ]);

  return (
    <main className="dashboard-shell">
      <AppHeader name={admin.name} isAdmin />
      <section className="dash-content">
        <div className="eyebrow">ADMINISTRAÇÃO</div>
        <h1>Solicitações de acesso</h1>
        <p className="muted">Avalie a finalidade informada antes de aprovar. Todas as ações são registradas em auditoria.</p>

        <h2 className="section-title">Pendentes ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="muted">Nenhuma solicitação pendente.</p>
        ) : (
          <div className="request-list">
            {pending.map((u) => (
              <article className="module-card request-card" key={u.id}>
                <div>
                  <h3>{u.name}</h3>
                  <p className="muted">{u.email} · {dateFmt.format(u.createdAt)} · {u.emailVerifiedAt ? "E-mail confirmado" : "E-mail não confirmado"}</p>
                  <p className="purpose">{u.purpose}</p>
                </div>
                <div className="row-actions">
                  {u.emailVerifiedAt ? <form action={approveUserAction}><UserIdField id={u.id} /><button className="button button-small" type="submit"><Check size={14}/> Aprovar</button></form> : <span className="muted">Aguardando confirmação</span>}
                  <form action={rejectUserAction}><UserIdField id={u.id} /><button className="button button-small button-ghost" type="submit"><X size={14}/> Rejeitar</button></form>
                </div>
              </article>
            ))}
          </div>
        )}

        <h2 className="section-title">Usuários</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Status</th><th>Atualizado</th><th /></tr></thead>
            <tbody>
              {others.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                  <td><span className={`badge badge-${u.status.toLowerCase()}`}>{statusLabel[u.status]}</span></td>
                  <td>{dateFmt.format(u.updatedAt)}</td>
                  <td className="row-actions">
                    {u.id !== admin.id && u.status === "APPROVED" && (
                      <form action={suspendUserAction}><UserIdField id={u.id} /><button className="button button-small button-ghost" type="submit"><Ban size={14}/> Suspender</button></form>
                    )}
                    {u.id !== admin.id && (u.status === "REJECTED" || u.status === "SUSPENDED") && (
                      <form action={approveUserAction}><UserIdField id={u.id} /><button className="button button-small button-ghost" type="submit"><Check size={14}/> Aprovar</button></form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
