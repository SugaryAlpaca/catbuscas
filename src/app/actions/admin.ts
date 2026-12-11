"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, type AuditAction } from "@/lib/audit";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

const idSchema = z.string().min(1).max(64);

async function review(
  formData: FormData,
  status: "APPROVED" | "REJECTED" | "SUSPENDED",
  action: AuditAction,
  allowedFrom: Array<"PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED">,
) {
  // A autorização é verificada em CADA action: server actions são endpoints públicos.
  const admin = await requireAdmin();
  const id = idSchema.parse(formData.get("userId"));
  if (id === admin.id) return; // admin não altera o próprio status

  const result = await db.user.updateMany({
    where: { id, status: { in: allowedFrom }, ...(status === "APPROVED" ? { emailVerifiedAt: { not: null } } : {}) },
    data: { status, reviewedAt: new Date(), reviewedById: admin.id },
  });
  if (result.count === 1) {
    if (status === "SUSPENDED") await db.session.deleteMany({ where: { userId: id } });
    await audit(action, admin.id, id);
  }
  revalidatePath("/admin");
}

export async function approveUserAction(formData: FormData) {
  await review(formData, "APPROVED", "USER_APPROVED", ["PENDING", "REJECTED", "SUSPENDED"]);
}

export async function rejectUserAction(formData: FormData) {
  await review(formData, "REJECTED", "USER_REJECTED", ["PENDING"]);
}

export async function suspendUserAction(formData: FormData) {
  await review(formData, "SUSPENDED", "USER_SUSPENDED", ["APPROVED"]);
}
