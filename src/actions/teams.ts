"use server";

import { revalidatePath } from "next/cache";

import { Role } from "@/generated/prisma/enums";
import { teamSchema } from "@/lib/validations/user";

import { getAdminUser, zodFieldErrors, type ActionResult } from "./_shared";
import prisma from "@/lib/prisma";

export async function createTeamAction(input: unknown): Promise<ActionResult> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: "غير مصرح لك بتنفيذ هذا الإجراء" };

  // Never trust the client: validate again on the server
  const parsed = teamSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "بيانات غير صحيحة",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }
  const data = parsed.data;

  const nameTaken = await prisma.team.findUnique({
    where: { name: data.name },
    select: { id: true },
  });
  if (nameTaken) {
    return { ok: false, fieldErrors: { name: "اسم الفريق مستخدم بالفعل" } };
  }

  // Rule from the schema comments: the supervisor must have role SUPERVISOR
  const supervisor = await prisma.user.findUnique({
    where: { id: data.supervisorId },
    select: { role: true, isActive: true },
  });
  if (
    !supervisor ||
    supervisor.role !== Role.SUPERVISOR ||
    !supervisor.isActive
  ) {
    return {
      ok: false,
      fieldErrors: {
        supervisorId: "يجب أن يكون المشرف مستخدمًا نشطًا بصلاحية مشرف",
      },
    };
  }

  await prisma.$transaction(async (tx) => {
    const team = await tx.team.create({
      data: {
        name: data.name,
        description: data.description,
        supervisorId: data.supervisorId,
        isActive: data.isActive,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: "team.create",
        entityType: "Team",
        entityId: team.id,
      },
    });
  });

  revalidatePath("/admin/teams");
  return { ok: true };
}
