// lib/validations/project.ts
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "اسم المشروع قصير جداً")
    .max(100, "اسم المشروع طويل جداً"),
  description: z
    .string()
    .trim()
    .max(1000, "الوصف طويل جداً")
    .optional()
    .transform((v) => (v ? v : undefined)),
  teamIds: z
    .array(z.string().min(1))
    .default([])
    .transform((ids) => [...new Set(ids)]),
  isActive: z.boolean(),

});

export const updateProjectSchema = createProjectSchema.extend({
  projectId: z.string().min(1),
});

export const setProjectActiveSchema = z.object({
  projectId: z.string().min(1),
  active: z.boolean(),
});
