import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-constants";

/**
 * Camada OTIMISTA: apenas redireciona quem não tem cookie de sessão.
 * A validação real (sessão no banco, conta APPROVED, papel ADMIN) acontece
 * no servidor em requireUser()/requireAdmin() — nunca confie só neste proxy.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
