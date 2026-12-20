// app/teams/actions.ts
"use server";

import { revalidatePath } from "next/cache";

import { AppError } from "@/lib/actions/errors";
import { safeAction } from "@/lib/actions/safe-action";
import type { FieldErrors } from "@/lib/actions/types";
import { requireUser } from "@/lib/auth-lib/session";
import { teamScope } from "@/lib/data-scope";
import prisma from "@/lib/prisma";
import {
  createTeamSchema,
  setTeamActiveSchema,
  updateTeamSchema,
} from "@/lib/validations/team";

/** Supervisor must exist and not be banned (deactivated). */
async function assertSupervisorUsable(
  supervisorId: string,
  fieldErrors: FieldErrors,
) {
  const supervisor = await prisma.user.findUnique({
    where: { id: supervisorId },
    select: { id: true, banned: true },
  });
  if (!supervisor) fieldErrors.supervisorId = "المشرف غير موجود";
  else if (supervisor.banned) fieldErrors.supervisorId = "حساب المشرف معطّل";
}

export async function getTeams() {
  const actor = await requireUser();

  return prisma.team.findMany({
    where: { AND: [teamScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      supervisor: { select: { id: true, name: true } },
      _count: { select: { members: true } },
    },
    orderBy: { name: "asc" },
  });
}

export const createTeamAction = safeAction(
  { schema: createTeamSchema, permission: { team: ["create"] } },
  async ({ input, audit }) => {
    const nameTaken = await prisma.team.findUnique({
      where: { name: input.name },
      select: { id: true },
    });

    const fieldErrors: FieldErrors = {};
    if (nameTaken) fieldErrors.name = "اسم الفريق مستخدم بالفعل";
    await assertSupervisorUsable(input.supervisorId, fieldErrors);
    if (Object.keys(fieldErrors).length) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", fieldErrors);
    }

    const created = await prisma.team.create({
      data: {
        name: input.name,
        description: input.description,
        supervisorId: input.supervisorId,
        isActive: input.isActive,
      },
      select: { id: true },
    });

    audit({ action: "team.create", entityType: "Team", entityId: created.id });
    revalidatePath("/admin/teams");
    return { id: created.id };
  },
);

export const updateTeamAction = safeAction(
  { schema: updateTeamSchema, permission: { team: ["update"] } },
  async ({ input, audit }) => {
    const [team, nameTaken] = await Promise.all([
      prisma.team.findUnique({
        where: { id: input.teamId },
        select: { id: true, supervisorId: true },
      }),
      prisma.team.findFirst({
        where: { name: input.name, id: { not: input.teamId } },
        select: { id: true },
      }),
    ]);
    if (!team) throw new AppError("NOT_FOUND", "الفريق غير موجود");

    const fieldErrors: FieldErrors = {};
    if (nameTaken) fieldErrors.name = "اسم الفريق مستخدم بالفعل";
    // Only re-validate the supervisor when it actually changes
    if (input.supervisorId !== team.supervisorId) {
      await assertSupervisorUsable(input.supervisorId, fieldErrors);
    }
    if (Object.keys(fieldErrors).length) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", fieldErrors);
    }

    await prisma.team.update({
      where: { id: input.teamId },
      data: {
        name: input.name,
        description: input.description ?? null,
        supervisorId: input.supervisorId,
      },
    });

    audit({
      action: "team.update",
      entityType: "Team",
      entityId: input.teamId,
    });
    revalidatePath("/admin/teams");
    return { id: input.teamId };
  },
);

/** Teams are deactivated, never deleted (members and projects reference them). */
export const setTeamActiveAction = safeAction(
  { schema: setTeamActiveSchema, permission: { team: ["update"] } },
  async ({ input, audit }) => {
    const team = await prisma.team.findUnique({
      where: { id: input.teamId },
      select: { id: true, supervisorId: true },
    });
    if (!team) throw new AppError("NOT_FOUND", "الفريق غير موجود");

    if (input.active) {
      // Don't reactivate a team whose supervisor has since been deactivated
      const supervisor = await prisma.user.findUnique({
        where: { id: team.supervisorId },
        select: { banned: true },
      });
      if (supervisor?.banned) {
        throw new AppError("CONFLICT", "يجب تعيين مشرف نشط للفريق قبل تفعيله");
      }
    } else {
      // createUserAction rejects inactive teams, so move active members out first
      const activeMembers = await prisma.user.count({
        where: { teamId: input.teamId, banned: { not: true } },
      });
      if (activeMembers > 0) {
        throw new AppError(
          "CONFLICT",
          "يجب نقل الأعضاء النشطين إلى فريق آخر أولاً",
        );
      }
    }

    await prisma.team.update({
      where: { id: input.teamId },
      data: { isActive: input.active },
    });

    audit({
      action: input.active ? "team.activate" : "team.deactivate",
      entityType: "Team",
      entityId: input.teamId,
    });
    revalidatePath("/admin/teams");
    return { teamId: input.teamId };
  },
);
