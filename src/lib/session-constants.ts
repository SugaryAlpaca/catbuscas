/** Constantes seguras para o runtime do proxy (sem imports de servidor). */
export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-session" : "session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 dias
