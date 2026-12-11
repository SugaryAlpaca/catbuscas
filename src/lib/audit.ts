import "server-only";
import { db } from "@/lib/db";

export type AuditAction =
  | "ACCESS_REQUESTED"
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGIN_BLOCKED_STATUS"
  | "LOGOUT"
  | "USER_APPROVED"
  | "USER_REJECTED"
  | "USER_SUSPENDED"\n  | "EMAIL_VERIFIED"\n  | "LOGIN_BLOCKED_UNVERIFIED"\n  | "PASSWORD_RESET"\n  | "PASSWORD_CHANGED";

export async function audit(action: AuditAction, userId?: string | null, detail?: string) {
  try {
    await db.auditLog.create({ data: { action, userId: userId ?? null, detail } });
  } catch (error) {
    // Falha de auditoria não deve derrubar o fluxo, mas precisa ser visível nos logs.
    console.error("audit log failed", action, error);
  }
}
