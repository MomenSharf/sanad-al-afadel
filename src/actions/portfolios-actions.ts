"use server";

import { revalidatePath } from "next/cache";

// 👇 copy the safeAction and AppError import lines from users-actions.ts here

import { getSessionUser } from "@/lib/auth-lib/session";
import { parseExcel } from "@/lib/portfolios/parse-excel";
import prisma from "@/lib/prisma";
import {
  createPortfolioFormDataSchema,
  deletePortfolioSchema,
  updatePortfolioSchema,
} from "@/lib/validations/portfolio";
import { safeAction } from "@/lib/actions/safe-action";
import { AppError } from "@/lib/actions/errors";

const PATH = "/tools/portfolios";

export const createPortfolioAction = safeAction(
  {
    schema: createPortfolioFormDataSchema,
    permission: { portfolio: ["create"] },
  },
  async ({ input, audit }) => {
    const user = await getSessionUser();
    if (!user) throw new AppError("CONFLICT", "يرجى تسجيل الدخول");

    const nameTaken = await prisma.portfolio.findUnique({
      where: { name: input.name },
      select: { id: true },
    });
    if (nameTaken) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", {
        name: "اسم المحفظة مستخدم بالفعل",
      });
    }

    const parsed = await parseExcel(input.file, input.searchable).catch(() => {
      throw new AppError("CONFLICT", "تعذر قراءة الملف", {
        file: "تأكد أن الملف سليم وغير فارغ ولا يتجاوز 100 ألف صف",
      });
    });

    const created = await prisma.$transaction(
      async (tx) => {
        const portfolio = await tx.portfolio.create({
          data: {
            name: input.name,
            description: input.description || null,
            fileName: input.file.name,
            columns: parsed.columns,
            rowsCount: parsed.records.length,
            createdById: user.id,
          },
          select: { id: true },
        });

        for (let i = 0; i < parsed.records.length; i += 1000) {
          await tx.portfolioRecord.createMany({
            data: parsed.records
              .slice(i, i + 1000)
              .map((r) => ({ ...r, portfolioId: portfolio.id })),
          });
        }

        return portfolio;
      },
      { timeout: 60_000 },
    );

    audit({
      action: "portfolio.create",
      entityType: "Portfolio",
      entityId: created.id,
    });
    revalidatePath(PATH);
    return { id: created.id };
  },
);

export const updatePortfolioAction = safeAction(
  { schema: updatePortfolioSchema, permission: { portfolio: ["update"] } },
  async ({ input, audit }) => {
    const nameTaken = await prisma.portfolio.findFirst({
      where: { name: input.name, id: { not: input.id } },
      select: { id: true },
    });
    if (nameTaken) {
      throw new AppError("CONFLICT", "يرجى تصحيح الحقول المحددة", {
        name: "اسم المحفظة مستخدم بالفعل",
      });
    }

    await prisma.portfolio.update({
      where: { id: input.id },
      data: { name: input.name, description: input.description || null },
    });

    audit({
      action: "portfolio.update",
      entityType: "Portfolio",
      entityId: input.id,
    });
    revalidatePath(PATH);
    return { id: input.id };
  },
);

export const deletePortfolioAction = safeAction(
  { schema: deletePortfolioSchema, permission: { portfolio: ["delete"] } },
  async ({ input, audit }) => {
    // records are removed automatically (onDelete: Cascade)
    await prisma.portfolio.delete({ where: { id: input.id } });

    audit({
      action: "portfolio.delete",
      entityType: "Portfolio",
      entityId: input.id,
    });
    revalidatePath(PATH);
    return { id: input.id };
  },
);