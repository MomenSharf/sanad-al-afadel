import { z } from "zod";
import { SuggestionCategory } from "@/generated/prisma/enums";

export const createSuggestionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "العنوان يجب ألا يقل عن 5 أحرف")
    .max(150, "العنوان يجب ألا يزيد عن 150 حرفًا"),
  description: z
    .string()
    .trim()
    .min(10, "الوصف يجب ألا يقل عن 10 أحرف")
    .max(2000, "الوصف يجب ألا يزيد عن 2000 حرف"),
  category: z.enum(SuggestionCategory, { error: "اختر التصنيف" }),
});

export type CreateSuggestionInput = z.input<typeof createSuggestionSchema>;
export type CreateSuggestionData = z.output<typeof createSuggestionSchema>;