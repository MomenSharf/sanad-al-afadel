import "server-only";

import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";
import { Role } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import { userScope } from "./scopes";

export const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  employeeCode: true,
  phone: true,
  jobTitle: true,
  banned: true,
  team: { select: { id: true, name: true } },
} satisfies Prisma.UserSelect;

const getUsersSchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(Role).optional(),
  teamId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function getUsers(params: z.input<typeof getUsersSchema> = {}) {
  const actor = await requireUser();
  const { search, role, teamId, page, pageSize } = getUsersSchema.parse(params);

  const where: Prisma.UserWhereInput = {
    AND: [
      userScope(actor),
      role ? { role } : {},
      teamId ? { teamId } : {},
      search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { employeeCode: { contains: search } },
            ],
          }
        : {},
    ],
  };

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: { name: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

/** Returns null when the user does not exist or is outside the actor's scope. */
export async function getUser(id: string) {
  const actor = await requireUser();

  return prisma.user.findFirst({
    where: { AND: [{ id }, userScope(actor)] },
    select: userSelect,
  });
}
