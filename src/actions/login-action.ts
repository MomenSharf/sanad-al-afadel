// src/actions/auth-actions.ts
"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

import type { FieldErrors } from "@/lib/actions/types";
import { auth } from "@/lib/auth-lib/auth";
import {
  loginSchema,
  type LoginInput,
} from "@/lib/validations/auth-validation";

type LoginFailure = {
  ok: false;
  message: string;
  fieldErrors?: FieldErrors;
};

const HOME_PATH = "/";

/** Only allow same-site relative paths (blocks open redirects). */
function safeRedirect(path?: string) {
  if (
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.startsWith("/\\") ||
    path.startsWith("/login")
  ) {
    return HOME_PATH;
  }
  return path;
}

/**
 * Returns only on failure. On success it redirects (and nextCookies() in
 * auth.ts sets the session cookie).
 */
export async function loginAction(
  raw: LoginInput,
  redirectTo?: string,
): Promise<LoginFailure> {
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "يرجى تصحيح الحقول المحددة", fieldErrors };
  }

  try {
    await auth.api.signInEmail({
      body: { email: parsed.data.email, password: parsed.data.password },
      // Forward headers so the rate limiter can see the client IP
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      const code = (error.body as { code?: string } | undefined)?.code;

      if (code === "BANNED_USER") {
        return {
          ok: false,
          message: "تم تعطيل هذا الحساب. يرجى التواصل مع مسؤول النظام.",
        };
      }
      if (error.statusCode === 429) {
        return {
          ok: false,
          message: "محاولات كثيرة. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.",
        };
      }
      if (error.statusCode === 401 || error.statusCode === 400) {
        // One generic message: never reveal whether the email exists
        return {
          ok: false,
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        };
      }
    }
    console.error("[loginAction]", error);
    return { ok: false, message: "حدث خطأ غير متوقع. حاول مرة أخرى." };
  }

  // redirect() throws, so it must stay outside the try/catch
  redirect(safeRedirect(redirectTo));
}
