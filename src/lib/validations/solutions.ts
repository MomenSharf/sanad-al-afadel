import { z } from "zod";

import { SolutionStatus } from "@/generated/prisma/enums";
import { toPlainText } from "@/lib/solutions/to-plain-text";

const fields = z.object({
  title: z
    .string()
    .trim()
    .min(3, "العنوان قصير جدًا")
    .max(150, "العنوان طويل جدًا"),
  content: z.array(z.record(z.string(), z.unknown())).min(1, "المحتوى مطلوب"),
  intent: z.enum(["draft", "submit"]),
});

const hasText = (v: z.infer<typeof fields>) =>
  v.intent === "draft" || !!toPlainText(v.content).trim();

const hasTextError = {
  message: "اكتب الحل قبل إرساله للمراجعة",
  path: ["content"],
};

export const createSolutionSchema = fields.refine(hasText, hasTextError);

export const updateSolutionSchema = fields
  .extend({ id: z.string().min(1) })
  .refine(hasText, hasTextError);

export const reviewSolutionSchema = z
  .object({
    id: z.string().min(1),
    updatedAt: z.iso.datetime(),
    status: z.enum(["APPROVED", "REJECTED"]),
    reviewNote: z.string().trim().max(1000, "الملاحظة طويلة جدًا").optional(),
  })
  .refine((v) => v.status === "APPROVED" || !!v.reviewNote, {
    message: "اكتب سبب الرفض",
    path: ["reviewNote"],
  });

export const listSolutionsSchema = z.object({
  tab: z.enum(["all", "mine"]).catch("all"),
  status: z.enum(SolutionStatus).optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});