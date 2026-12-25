// src/lib/auth/session.ts
import "server-only";

import { headers } from "next/headers";

import { Role } from "@/generated/prisma/enums";
import { AppError } from "@/lib/actions/errors";
import { can, type Permissions } from "@/lib/auth-lib/permissions";
import prisma from "@/lib/prisma";

import { auth } from "./auth";

export type SessionUser = (typeof auth.$Infer.Session)["user"];

export async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) return null;

  const isAdmin = Boolean(session.user.role === Role.ADMIN);

  return { ...session.user, isAdmin };
}
export async function requireUser(opts?: { allowPasswordChange?: boolean }) {
  const user = await getSessionUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Please sign in");
  if (user.banned) throw new AppError("FORBIDDEN", "Your account is disabled");

  return user;
}

export async function requirePermission(
  perms: Permissions,
  opts?: { allowPasswordChange?: boolean },
) {
  const user = await requireUser(opts);
  if (!can(user.role, perms)) {
    throw new AppError("FORBIDDEN", "You don't have permission to do this");
  }
  return user;
}
