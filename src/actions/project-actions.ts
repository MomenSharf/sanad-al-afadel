// app/projects/actions.ts
"use server";

import { revalidatePath } from "next/cache";

import { AppError } from "@/lib/actions/errors";
import {  safeAction } from "@/lib/actions/safe-action";
import type { FieldErrors } from "@/lib/actions/types";
import prisma from "@/lib/prisma";
import {
  createProjectSchema,
  setProjectActiveSchema,
  updateProjectSchema,
} from "@/lib/validations/project";

/** Every team id must exist; newly added ones must also be active. */
async function assertTeamsUsable(
  teamIds: string[],
  fieldErrors: FieldErrors,
  alreadyLinked: string[] = [],
) {
  if (teamIds.length === 0) return;
  const teams = await prisma.team.findMany({
    where: { id: { in: teamIds } },
    select: { id: true, isActive: true },
  });
  const byId = new Map(teams.map((t) => [t.id, t]));
  for (const id of teamIds) {
    const t = byId.get(id);
    if (!t) {
      fieldErrors.teamIds = "أحد الفرق غير موجود";
      return;
    }
    // Keeping an already-linked inactive team is fine; adding a new one is not
    if (!t.isActive && !alreadyLinked.includes(id)) {
      fieldErrors.teamIds = "أحد الفرق المحددة غير متاح";
      return;
    }
  }
}

export const createProjectAction = safeAction(
  { schema: createProjectSchema, permission: { project: ["create"] } },
  async ({ input, audit }) => {
    const [nameTaken] = await Promise.all([
      prisma.project.findUnique({
        where: { name: input.name },
        select: { id: true },
      }),
    ]);

    const fieldErrors: FieldErrors = {};
    if (nameTaken) fieldErrors.name = "اسم المشروع مستخدم بالفعل";
    await assertTeamsUsable(input.teamIds, fieldErrors);
    if (Object.keys(fieldErrors).length) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", fieldErrors);
    }

    const created = await prisma.project.create({
      data: {
        name: input.name,
        description: input.description,
        teams: { create: input.teamIds.map((teamId) => ({ teamId })) },
      },
      select: { id: true },
    });

    audit({
      action: "project.create",
      entityType: "Project",
      entityId: created.id,
    });
    revalidatePath("/admin/projects");
    return { id: created.id };
  },
);

export const updateProjectAction = safeAction(
  { schema: updateProjectSchema, permission: { project: ["update"] } },
  async ({ input, audit }) => {
    const [project, nameTaken, linked] = await Promise.all([
      prisma.project.findUnique({
        where: { id: input.projectId },
        select: { id: true },
      }),
      prisma.project.findFirst({
        where: { name: input.name, id: { not: input.projectId } },
        select: { id: true },
      }),
      prisma.projectTeam.findMany({
        where: { projectId: input.projectId },
        select: { teamId: true },
      }),
    ]);
    if (!project) throw new AppError("NOT_FOUND", "المشروع غير موجود");

    const linkedIds = linked.map((l) => l.teamId);
    const fieldErrors: FieldErrors = {};
    if (nameTaken) fieldErrors.name = "اسم المشروع مستخدم بالفعل";
    await assertTeamsUsable(input.teamIds, fieldErrors, linkedIds);
    if (Object.keys(fieldErrors).length) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", fieldErrors);
    }

    // Sync the team links: remove dropped, add new
    const toRemove = linkedIds.filter((id) => !input.teamIds.includes(id));
    const toAdd = input.teamIds.filter((id) => !linkedIds.includes(id));

    await prisma.$transaction([
      prisma.project.update({
        where: { id: input.projectId },
        data: { name: input.name, description: input.description ?? null },
      }),
      prisma.projectTeam.deleteMany({
        where: { projectId: input.projectId, teamId: { in: toRemove } },
      }),
      prisma.projectTeam.createMany({
        data: toAdd.map((teamId) => ({ projectId: input.projectId, teamId })),
        skipDuplicates: true,
      }),
    ]);

    audit({
      action: "project.update",
      entityType: "Project",
      entityId: input.projectId,
    });
    revalidatePath("/admin/projects");
    return { id: input.projectId };
  },
);

/** Projects are deactivated, never deleted. */
export const setProjectActiveAction = safeAction(
  { schema: setProjectActiveSchema, permission: { project: ["update"] } },
  async ({ input, audit }) => {
    const project = await prisma.project.findUnique({
      where: { id: input.projectId },
      select: { id: true, isActive: true },
    });
    if (!project) throw new AppError("NOT_FOUND", "المشروع غير موجود");
    if (project.isActive === input.active)
      return { projectId: input.projectId };

    await prisma.project.update({
      where: { id: input.projectId },
      data: { isActive: input.active },
    });

    audit({
      action: input.active ? "project.activate" : "project.deactivate",
      entityType: "Project",
      entityId: input.projectId,
    });
    revalidatePath("/admin/projects");
    return { projectId: input.projectId };
  },
);
