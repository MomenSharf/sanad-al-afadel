import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { Role, SolutionStatus } from "@/generated/prisma/enums";

/* Who can see what (applied inside every query) */

// Better Auth types the role as string | null | undefined.
// Anything that is not ADMIN / MANAGER / SUPERVISOR gets the collector scope (least privilege).
export type Actor = { id: string; role?: string | null };

export const isAll = (a: Actor) =>
  a.role === Role.ADMIN || a.role === Role.MANAGER;

export function userScope(a: Actor): Prisma.UserWhereInput {
  if (isAll(a)) return {};
  if (a.role === Role.SUPERVISOR)
    return { OR: [{ id: a.id }, { team: { supervisorId: a.id } }] };
  return { id: a.id }; // collector: only themselves
}

export function teamScope(a: Actor): Prisma.TeamWhereInput {
  if (isAll(a)) return {};
  if (a.role === Role.SUPERVISOR) return { supervisorId: a.id };
  return { members: { some: { id: a.id } } }; // collector: own team
}

export function projectScope(a: Actor): Prisma.ProjectWhereInput {
  return isAll(a) ? {} : { teams: { some: { team: teamScope(a) } } };
}

// Everyone: approved + their own. Admin: also everything except other people's drafts.
export function solutionScope(a: Actor): Prisma.SolutionWhereInput {
  return {
    OR: [
      { authorId: a.id },
      a.role === Role.ADMIN
        ? { status: { not: SolutionStatus.DRAFT } }
        : { status: SolutionStatus.APPROVED },
    ],
  };
}