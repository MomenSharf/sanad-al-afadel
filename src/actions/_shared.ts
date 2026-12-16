import { headers } from "next/headers";
import type { ZodError } from "zod";

import { auth } from "@/lib/auth-lib/auth"; // Better Auth instance

export type ActionResult =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: Record<string, string> };

/** { fieldName: firstMessage } from a Zod error, ready for form.setError. */
export function zodFieldErrors(error: ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !(key in fieldErrors)) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

/**
 * Returns the signed-in user only if they are an admin, otherwise null.
 * The role is lower-cased because Prisma returns "ADMIN" while Better Auth
 * access-control uses "admin".
 */
export async function getAdminUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user) return null;
  // !!!! user.role error
  return String(user ?? "").toLowerCase() === "admin" ? user : null;
}
