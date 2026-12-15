// app/users/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { createAction } from "@/lib/actions/create-action";
import { AppError } from "@/lib/actions/errors";
import type { FieldErrors } from "@/lib/actions/types";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { changePasswordSchema, createUserSchema } from "@/lib/validations/user";

export const createUserAction = createAction(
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
          mustChangePassword: true, // forced change on first login
        },
      },
      headers: await headers(),
    });

    audit({ action: "user.create", entityType: "User", entityId: created.id });
    revalidatePath("/admin/users");
    return { id: created.id };
  },
);

/** Users are deactivated (banned), never deleted. Ban also revokes their sessions. */
export const setUserActiveAction = createAction(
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

export const changePasswordAction = createAction(
  { schema: changePasswordSchema },
  async ({ input, user: actor, audit }) => {
    try {
      await auth.api.changePassword({
        body: {
          currentPassword: input.currentPassword,
          newPassword: input.newPassword,
          revokeOtherSessions: true,
        },
        headers: await headers(),
      });
    } catch {
      throw new AppError("VALIDATION", "يرجى تصحيح الحقول المحددة", {
        currentPassword: "كلمة المرور الحالية غير صحيحة",
        
      });
    }

    // clear the forced-change flag
    await prisma.user.update({
      where: { id: actor.id },
      data: { mustChangePassword: false },
    });

    audit({
      action: "user.change_password",
      entityType: "User",
      entityId: actor.id,
    });
    return { userId: actor.id };
  },
);
