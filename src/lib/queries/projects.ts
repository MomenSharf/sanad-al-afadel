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

export async function getProject(id: string) {
  const actor = await requireUser();

  return prisma.project.findFirst({
    where: { AND: [{ id }, projectScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      teams: {
        select: {
          team: {
            select: {
              id: true,
              name: true,
              supervisor: { select: { name: true } },
              _count: { select: { members: true } },
            },
          },
        },
        orderBy: { team: { name: "asc" } },
      },
    },
  });
}