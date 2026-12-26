"use server";

import { revalidatePath } from "next/cache";

import type { Prisma } from "@/generated/prisma/client";
import { AppError } from "@/lib/actions/errors";
import { safeAction } from "@/lib/actions/safe-action";
import prisma from "@/lib/prisma";
import { toPlainText } from "@/lib/solutions/to-plain-text";
import {
  createSolutionSchema,
  reviewSolutionSchema,
  updateSolutionSchema,
} from "@/lib/validations/solutions";

const pendingFields = () => ({
  status: "PENDING" as const,
  submittedAt: new Date(),
  reviewedById: null,
  reviewedAt: null,
  reviewNote: null,
});


export const createSolutionAction = safeAction(
  { schema: createSolutionSchema, permission: { solution: ["create"] } },
  async ({ input, user, audit }) => {
    const created = await prisma.solution.create({
      data: {
        title: input.title,
        content: JSON.parse(JSON.stringify(input.content)) as Prisma.InputJsonValue,
        plainText: toPlainText(input.content),
        authorId: user.id, // never from the client
        ...(input.intent === "submit" ? pendingFields() : {}),
      },
      select: { id: true, status: true },
    });

    audit({
      action: "solution.create",
      entityType: "Solution",
      entityId: created.id,
    });
    revalidatePath("/solutions");
    return created;
  },
);

export const updateSolutionAction = safeAction(
  { schema: updateSolutionSchema, permission: { solution: ["update"] } },
  async ({ input, user, audit }) => {
    const current = await prisma.solution.findUnique({
      where: { id: input.id },
      select: { authorId: true, status: true },
    });
    if (!current || current.authorId !== user.id) {
      throw new AppError("NOT_FOUND", "الحل غير موجود");
    }

    const needsReview =
      input.intent === "submit" ||
      current.status === "PENDING" ||
      current.status === "APPROVED";

    const updated = await prisma.solution.update({
      where: { id: input.id },
      data: {
        title: input.title,
        content: JSON.parse(JSON.stringify(input.content)) as Prisma.InputJsonValue,
        plainText: toPlainText(input.content),
        ...(needsReview ? pendingFields() : {}),
      },
      select: { id: true, status: true },
    });

    audit({
      action: "solution.update",
      entityType: "Solution",
      entityId: updated.id,
    });
    revalidatePath("/solutions");
    revalidatePath(`/solutions/${updated.id}`);
    return updated;
  },
);

export const reviewSolutionAction = safeAction(
  { schema: reviewSolutionSchema, permission: { solution: ["review"] } },
  async ({ input, user, audit }) => {
    // fails if the author changed it after the admin opened it
    const { count } = await prisma.solution.updateMany({
      where: {
        id: input.id,
        status: "PENDING",
        updatedAt: new Date(input.updatedAt),
      },
      data: {
        status: input.status,
        reviewNote: input.reviewNote || null,
        reviewedById: user.id,
        reviewedAt: new Date(),
      },
    });
    if (!count) {
      throw new AppError(
        "NOT_FOUND",
        "تم تعديل الحل، حدّث الصفحة وراجعه مرة أخرى",
      );
    }

    audit({
      action: "solution.review",
      entityType: "Solution",
      entityId: input.id,
    });
    revalidatePath("/solutions");
    revalidatePath(`/solutions/${input.id}`);
    return { id: input.id };
  },
);