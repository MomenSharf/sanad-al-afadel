// lib/validations/team.ts
import { z } from "zod";

export const createTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "اسم الفريق قصير جداً")
    .max(100, "اسم الفريق طويل جداً"),
  description: z
    .string()
    .trim()
    .max(500, "الوصف طويل جداً")
    .optional()
    .transform((v) => (v ? v : undefined)),
  supervisorId: z.string().min(1, "المشرف مطلوب"),
  isActive: z.boolean(),
});

export const updateTeamSchema = createTeamSchema.extend({
  teamId: z.string().min(1),
});

export const setTeamActiveSchema = z.object({
  teamId: z.string().min(1),
  active: z.boolean(),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
