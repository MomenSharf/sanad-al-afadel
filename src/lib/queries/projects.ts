import "server-only";

import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import { projectScope } from "./scopes";

export async function getProjects() {
  const actor = await requireUser();

  return prisma.project.findMany({
    where: { AND: [projectScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      teams: { select: { team: { select: { id: true, name: true } } } },
    },
    orderBy: { name: "asc" },
  });
}
