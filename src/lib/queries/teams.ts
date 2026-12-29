import "server-only";

import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import { teamScope } from "./scopes";
import { userScope } from "../data-scope";
import { userSelect } from "./users";

export async function getTeams() {
  const actor = await requireUser();

  return prisma.team.findMany({
    where: { AND: [teamScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      supervisor: { select: { id: true, name: true } },
      _count: { select: { members: true } },
    },
    orderBy: { name: "asc" },
  });
}

export async function getTeam(id: string) {
  const actor = await requireUser();

  return prisma.team.findFirst({
    where: { AND: [{ id }, teamScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      supervisor: { select: { id: true, name: true } },
      members: {
        where: userScope(actor),
        select: userSelect,
        orderBy: { name: "asc" },
      },
    },
  });
}