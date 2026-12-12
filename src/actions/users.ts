"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createUserSchema, type CreateUserData } from "@/lib/validations/user";
// import { auth } from "@/lib/auth";            // Better Auth instance
// import { prisma } from "@/lib/prisma";        // Prisma 7 client
// import { requireRole } from "@/lib/permissions";

export type ActionResult =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: Record<string, string> };

/**
 * Never trust the client: the schema runs again here.
 * Accepts `unknown` so it also validates input that bypassed the form.
 */
export async function createUserAction(input: CreateUserData | unknown): Promise<ActionResult> {
  // await requireRole(["admin"]); // only admins create users

  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    const { fieldErrors } = z_flatten(parsed.error);
    return { ok: false, message: "Invalid data", fieldErrors };
  }

  const data = parsed.data;

  // Uniqueness checks (email + employeeCode are @@unique in the schema)
  const emailTaken = await prisma.user.findUnique({ where: { email: data.email } });
  if (emailTaken) return { ok: false, fieldErrors: { email: "Email already in use" } };
  //
  if (data.employeeCode) {
    const codeTaken = await prisma.user.findUnique({ where: { employeeCode: data.employeeCode } });
    if (codeTaken) return { ok: false, fieldErrors: { employeeCode: "Employee code already in use" } };
  }

  // If a team is selected, you may also check it is active.
  // Create through Better Auth so the password is hashed correctly:
  // await auth.api.createUser({ body: { email: data.email, password: data.password, name: data.name, role: data.role, data: { ... } } });
  // await prisma.auditLog.create({ data: { actorId, action: "user.create", entityType: "User", entityId: newUser.id } });

  void data;
  return { ok: true };
}

/** Flattens a Zod error into { fieldName: firstMessage }. */
function z_flatten(error: import("zod").ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !(key in fieldErrors)) fieldErrors[key] = issue.message;
  }
  return { fieldErrors };
}
