// app/users/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { Prisma, Role } from "@/generated/prisma/client";
import { AppError } from "@/lib/actions/errors";
import { safeAction } from "@/lib/actions/safe-action";
import type { FieldErrors } from "@/lib/actions/types";
import { auth } from "@/lib/auth-lib/auth";
import { requireUser } from "@/lib/auth-lib/session";
import { userScope } from "@/lib/data-scope";
import prisma from "@/lib/prisma";
import { createUserSchema, updateUserSchema } from "@/lib/validations/user";

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  employeeCode: true,
  phone: true,
  jobTitle: true,
  banned: true,
  team: { select: { id: true, name: true } },
} satisfies Prisma.UserSelect;

const getUsersSchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(Role).optional(),
  teamId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function getUsers(params: z.input<typeof getUsersSchema> = {}) {
  const actor = await requireUser();
  const { search, role, teamId, page, pageSize } = getUsersSchema.parse(params);

  const where: Prisma.UserWhereInput = {
    AND: [
      userScope(actor),
      role ? { role } : {},
      teamId ? { teamId } : {},
      search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { employeeCode: { contains: search } },
            ],
          }
        : {},
    ],
  };

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: { name: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

/** Returns null when the user does not exist or is outside the actor's scope. */
export async function getUser(id: string) {
  const actor = await requireUser();

  return prisma.user.findFirst({
    where: { AND: [{ id }, userScope(actor)] },
    select: userSelect,
  });
}

export const createUserAction = safeAction(
  { schema: createUserSchema, permission: { user: ["create"] } },
  async ({ input, audit }) => {
    const [emailTaken, codeTaken, team] = await Promise.all([
      prisma.user.findUnique({
        where: { email: input.email },
        select: { id: true },
      }),
      input.employeeCode
        ? prisma.user.findUnique({
            where: { employeeCode: input.employeeCode },
            select: { id: true },
          })
        : null,
      input.teamId
        ? prisma.team.findUnique({
            where: { id: input.teamId },
            select: { isActive: true },
          })
        : null,
    ]);

    const fieldErrors: FieldErrors = {};
    if (emailTaken) fieldErrors.email = "البريد الإلكتروني مستخدم بالفعل";
    if (codeTaken) fieldErrors.employeeCode = "كود الموظف مستخدم بالفعل";
    if (input.teamId && !team?.isActive) fieldErrors.teamId = "الفريق غير متاح";
    if (Object.keys(fieldErrors).length) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", fieldErrors);
    }

    const { user: created } = await auth.api.createUser({
      body: {
        email: input.email,
        password: input.password,
        name: input.name,
        role: input.role,
        data: {
          employeeCode: input.employeeCode,
          phone: input.phone,
          jobTitle: input.jobTitle,
          teamId: input.teamId,
        },
      },
      headers: await headers(),
    });

    audit({ action: "user.create", entityType: "User", entityId: created.id });
    revalidatePath("/admin/users");
    return { id: created.id };
  },
);

export const updateUserAction = safeAction(
  { schema: updateUserSchema, permission: { user: ["update"] } },
  async ({ input, audit }) => {
    const [emailTaken, codeTaken, team] = await Promise.all([
      prisma.user.findFirst({
        where: { email: input.email, id: { not: input.id } },
        select: { id: true },
      }),
      input.employeeCode
        ? prisma.user.findFirst({
            where: {
              employeeCode: input.employeeCode,
              id: { not: input.id },
            },
            select: { id: true },
          })
        : null,
      input.teamId
        ? prisma.team.findUnique({
            where: { id: input.teamId },
            select: { isActive: true },
          })
        : null,
    ]);

    const fieldErrors: FieldErrors = {};

    if (emailTaken) fieldErrors.email = "البريد الإلكتروني مستخدم بالفعل";
    if (codeTaken) fieldErrors.employeeCode = "كود الموظف مستخدم بالفعل";
    if (input.teamId && !team?.isActive) fieldErrors.teamId = "الفريق غير متاح";

    if (Object.keys(fieldErrors).length) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", fieldErrors);
    }

    const existing = await prisma.user.findUnique({
      where: { id: input.id },
      select: { id: true },
    });

    if (!existing) {
      throw new AppError("NOT_FOUND", "المستخدم غير موجود");
    }

    const { id } = await auth.api.adminUpdateUser({
      body: {
        userId: input.id,
        data: {
          name: input.name,
          email: input.email,
          role: input.role,
          employeeCode: input.employeeCode,
          phone: input.phone,
          jobTitle: input.jobTitle,
          teamId: input.teamId,
        },
      },
      headers: await headers(),
    });

    audit({
      action: "user.update",
      entityType: "User",
      entityId: id,
    });

    revalidatePath("/admin/users");

    return { id };
  },
);

/** Users are deactivated (banned), never deleted. Ban also revokes their sessions. */
export const setUserActiveAction = safeAction(
  {
    schema: z.object({ userId: z.string().min(1), active: z.boolean() }),
    permission: { user: ["ban"] },
  },
  async ({ input, user: actor, audit }) => {
    if (input.userId === actor.id) {
      throw new AppError("VALIDATION", "لا يمكنك تعطيل حسابك الخاص");
    }

    if (input.active) {
      await auth.api.unbanUser({
        body: { userId: input.userId },
        headers: await headers(),
      });
    } else {
      // Team.supervisorId is onDelete: Restrict, so reassign teams first
      const teams = await prisma.team.count({
        where: { supervisorId: input.userId, isActive: true },
      });
      if (teams > 0) {
        throw new AppError(
          "CONFLICT",
          "يجب نقل الفرق النشطة الخاصة بهذا المشرف أولاً",
        );
      }
      await auth.api.banUser({
        body: { userId: input.userId, banReason: "تم التعطيل بواسطة المسؤول" },
        headers: await headers(),
      });
    }

    audit({
      action: input.active ? "user.activate" : "user.deactivate",
      entityType: "User",
      entityId: input.userId,
    });
    revalidatePath("/admin/users");
    return { userId: input.userId };
  },
);
