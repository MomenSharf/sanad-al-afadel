import { z } from "zod"; // requires zod v4

import { Role } from "@/generated/prisma/enums";
import { optionalString } from "./utils";

const password = z
  .string()
  .min(8, "يجب ألا تقل كلمة المرور عن 8 أحرف")
  .max(128, "كلمة المرور طويلة جدًا")
  .regex(/[A-Za-z]/, "يجب أن تحتوي كلمة المرور على حرف إنجليزي واحد على الأقل")
  .regex(/[0-9]/, "يجب أن تحتوي كلمة المرور على رقم واحد على الأقل");

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "يجب ألا يقل الاسم عن حرفين")
    .max(100, "يجب ألا يزيد الاسم عن 100 حرف"),

  email: z.email("يرجى إدخال بريد إلكتروني صحيح").trim().toLowerCase(),

  password,

  role: z.enum(Role, {
    error: "يرجى اختيار صلاحية المستخدم",
  }),
 employeeCode: z
  .string()
  .trim()
  .min(1, "الرقم الوظيفي مطلوب")
  .max(30, "يجب ألا يزيد الرقم الوظيفي عن 30 حرفًا")
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "يسمح باستخدام الأحرف الإنجليزية والأرقام والرمزين - و _ فقط",
  ),

phone: z
  .string()
  .trim()
  .min(1, "رقم الهاتف مطلوب")
  .regex(/^\+?[0-9\s-]{7,15}$/, "يرجى إدخال رقم هاتف صحيح"),

  jobTitle: optionalString(
    z.string().trim().max(100, "يجب ألا يتجاوز المسمى الوظيفي 100 حرف"),
  ),

  teamId: optionalString(z.string().min(1, "يرجى اختيار الفريق")),

  isActive: z.boolean(),

  mustChangePassword: z.boolean(),
});

/** Edit: password is changed through a separate reset flow. */
export const updateUserSchema = createUserSchema.omit({ password: true });

/** Form input types. */
export type CreateUserInput = z.input<typeof createUserSchema>;

/** Validated output types. */
export type CreateUserData = z.output<typeof createUserSchema>;

// ─── الفريق والمشروع ───────────────────────────

export const teamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "يجب ألا يقل اسم الفريق عن حرفين")
    .max(100, "يجب ألا يزيد اسم الفريق عن 100 حرف"),

  description: optionalString(
    z.string().trim().max(500, "يجب ألا يتجاوز الوصف 500 حرف"),
  ),

  supervisorId: z.string().min(1, "يرجى اختيار المشرف المسؤول"),

  isActive: z.boolean(),
});

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "يجب ألا يقل اسم المشروع عن حرفين")
    .max(100, "يجب ألا يزيد اسم المشروع عن 100 حرف"),

  description: optionalString(
    z.string().trim().max(500, "يجب ألا يتجاوز الوصف 500 حرف"),
  ),

  teamIds: z.array(z.string()).min(1, "يجب اختيار فريق واحد على الأقل للمشروع"),

  isActive: z.boolean(),
});
