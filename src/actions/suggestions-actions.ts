"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { SuggestionStatus } from "@/generated/prisma/enums";
import { AppError } from "@/lib/actions/errors";
import { safeAction } from "@/lib/actions/safe-action";
import { auth } from "@/lib/auth-lib/auth";
import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import {
  createSuggestionSchema,
  reviewSuggestionSchema,
} from "@/lib/validations/suggestion";

export const createSuggestionAction = safeAction(
  { schema: createSuggestionSchema, permission: { suggestion: ["create"] } },
  async ({ input, audit }) => {
    const user = await requireUser();

    const created = await prisma.suggestion.create({
      data: {
        title: input.title,
        description: input.description,
        category: input.category,
        authorId: user.id, // never from the client
      },
      select: { id: true },
    });

    audit({
      action: "suggestion.create",
      entityType: "Suggestion",
      entityId: created.id,
    });
    revalidatePath("/suggestions");
    return { id: created.id };
  },
);

export const reviewSuggestion = safeAction(
  // أضف هذه الصلاحية في ملف الصلاحيات (للأدمن)
  { schema: reviewSuggestionSchema, permission: { suggestion: ["review"] } },
  async ({ input, user, audit }) => {
    const isPending = input.status === SuggestionStatus.UNDER_REVIEW;

    const suggestion = await prisma.suggestion.update({
      where: { id: input.id },
      data: {
        status: input.status,
        reviewNote: input.reviewNote || null,
        reviewerId: isPending ? null : user.id,
        reviewedAt: isPending ? null : new Date(),
      },
      select: { id: true },
    });

    // طابق أسماء الحقول مع نوع AuditEntry عندك
    audit({
      action: "suggestion.review",
      entityType: "Suggestion",
      entityId: suggestion.id,
    });

    revalidatePath("/suggestions"); // عدّل المسار لو الصفحة في مكان آخر
    return suggestion;
  },
);
