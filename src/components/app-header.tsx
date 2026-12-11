import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Brand } from "@/components/brand";

export function AppHeader({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  return (
    <header className="dash-top">
      <Brand />
      <div className="nav-actions">
        <span className="status"><i /> {name}</span>
        {isAdmin && (
          <Link className="text-link admin-link" href="/admin"><ShieldCheck size={14} /> Administração</Link>
        )}
        <form action={logoutAction}>
          <button className="button button-small button-ghost" type="submit"><LogOut size={14} /> Sair</button>
        </form>
      </div>
    </header>
  );
}
