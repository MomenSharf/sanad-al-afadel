import "server-only";

import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import { teamScope } from "./scopes";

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
