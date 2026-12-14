// src/lib/auth/session.ts
import "server-only";

import { headers } from "next/headers";

import { AppError } from "@/lib/actions/errors";
import { auth } from "@/lib/auth";
import { can, type Permissions } from "@/lib/auth/permissions";
import prisma from "@/lib/prisma";

export type SessionUser = (typeof auth.$Infer.Session)["user"];

export async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user ?? null;
}
export async function requireUser(opts?: { allowPasswordChange?: boolean }) {
  const user = await getSessionUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Please sign in");
  if (user.banned) throw new AppError("FORBIDDEN", "Your account is disabled");
  if (user.mustChangePassword && !opts?.allowPasswordChange) {
    throw new AppError(
      "PASSWORD_CHANGE_REQUIRED",
      "You must change your password first",
    );
  }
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

/** Data-level rule: supervisors only touch their own teams. Call after requirePermission. */
export async function assertTeamScope(user: SessionUser, teamId: string) {
  if (user.role === "ADMIN") return;
  if (user.role === "SUPERVISOR") {
    const own = await prisma.team.findFirst({
      where: { id: teamId, supervisorId: user.id },
      select: { id: true },
    });
    if (own) return;
  }
  throw new AppError("FORBIDDEN", "This team is outside your scope");
}
