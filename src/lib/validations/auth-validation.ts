// src/lib/validations/auth.ts
import { z } from "zod";

// Login only checks "is it filled in". The 10-char minimum is enforced when the
// password is created, not here, so old/temporary passwords never get a
// different error than "wrong credentials".
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("صيغة البريد الإلكتروني غير صحيحة"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export type LoginInput = z.input<typeof loginSchema>;
export type LoginData = z.output<typeof loginSchema>;
