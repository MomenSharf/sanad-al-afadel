"use server";

import { revalidatePath } from "next/cache";

import { projectSchema } from "@/lib/validations/user";

import { getAdminUser, zodFieldErrors, type ActionResult } from "./_shared";
import prisma from "@/lib/prisma";

export async function createProjectAction(
  input: unknown,
): Promise<ActionResult> {
  const admin = await getAdminUser();
  if (!admin) return { ok: false, message: "غير مصرح لك بتنفيذ هذا الإجراء" };

  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "بيانات غير صحيحة",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }
  const data = parsed.data;
  const teamIds = [...new Set(data.teamIds)];

  const nameTaken = await prisma.project.findUnique({
    where: { name: data.name },
    select: { id: true },
  });
  if (nameTaken) {
    return { ok: false, fieldErrors: { name: "اسم المشروع مستخدم بالفعل" } };
  }

  // Every selected team must exist and be active
  const validTeams = await prisma.team.count({
    where: { id: { in: teamIds }, isActive: true },
  });
  if (validTeams !== teamIds.length) {
    return {
      ok: false,
      fieldErrors: { teamIds: "أحد الفرق المختارة غير موجود أو غير نشط" },
    };
  }

  await prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
        teams: { create: teamIds.map((teamId) => ({ teamId })) },
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: "project.create",
        entityType: "Project",
        entityId: project.id,
      },
    });
  });

  revalidatePath("/admin/projects");
  return { ok: true };
}
