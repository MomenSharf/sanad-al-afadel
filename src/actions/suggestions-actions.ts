"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";


import { createSuggestionSchema } from "@/lib/validations/suggestion";
import { safeAction } from "@/lib/actions/safe-action";
import { AppError } from "@/lib/actions/errors";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth-lib/auth";
import { requireUser } from "@/lib/auth-lib/session";

export const createSuggestionAction = safeAction(
  { schema: createSuggestionSchema, permission: { suggestion: ["create"] } },
  async ({ input, audit }) => {
    const user = await requireUser()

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