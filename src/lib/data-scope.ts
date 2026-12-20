import { Prisma } from "@/generated/prisma/client";
import { Role } from "@/generated/prisma/enums";

export type Actor = { id: string; role?: string | null };

export const isAll = (a: Actor) => a.role === Role.ADMIN || a.role === Role.MANAGER;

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
