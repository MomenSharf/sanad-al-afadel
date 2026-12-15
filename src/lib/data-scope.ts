import type { Prisma } from "@/generated/prisma/client";
import { Role } from "@/generated/prisma/enums";

export type Actor = { id: string; role: Role };

// ADMIN / MANAGER -> everyone | SUPERVISOR -> self + members of their teams | COLLECTOR -> self
export function userScope(actor: Actor): Prisma.UserWhereInput {
  switch (actor.role) {
    case Role.ADMIN:
    case Role.MANAGER:
      return {};
    case Role.SUPERVISOR:
      return { OR: [{ id: actor.id }, { team: { supervisorId: actor.id } }] };
    case Role.COLLECTOR:
      return { id: actor.id };
  }
}

// ADMIN / MANAGER -> all | SUPERVISOR -> teams they supervise | COLLECTOR -> their own team
export function teamScope(actor: Actor): Prisma.TeamWhereInput {
  switch (actor.role) {
    case Role.ADMIN:
    case Role.MANAGER:
      return {};
    case Role.SUPERVISOR:
      return { supervisorId: actor.id };
    case Role.COLLECTOR:
      return { members: { some: { id: actor.id } } };
  }
}

// A project is visible when at least one visible team works on it
export function projectScope(actor: Actor): Prisma.ProjectWhereInput {
  const scope = teamScope(actor);
  return Object.keys(scope).length ? { teams: { some: { team: scope } } } : {};
}