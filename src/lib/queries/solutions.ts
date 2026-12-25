import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { Role, SolutionStatus } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import type { SolutionFilters, SolutionTab } from "@/lib/solutions/search-params";
import { listSolutionsSchema } from "@/lib/validations/solutions";

import { solutionScope, type Actor } from "./scopes";

const PAGE_SIZE = 10;

function tabScope(a: Actor, tab: SolutionTab): Prisma.SolutionWhereInput {
  if (tab === "mine") return { authorId: a.id };
  return a.role === Role.ADMIN
    ? { status: { not: SolutionStatus.DRAFT } }
    : { status: SolutionStatus.APPROVED };
}

export async function getSolutionCounts() {
  const actor = await requireUser();

  const countTab = async (tab: SolutionTab) => {
    const rows = await prisma.solution.groupBy({
      by: ["status"],
      where: { AND: [solutionScope(actor), tabScope(actor, tab)] },
      _count: { _all: true },
    });

    const counts: Record<SolutionStatus, number> = {
      DRAFT: 0,
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
    };
    for (const row of rows) counts[row.status] = row._count._all;
    return counts;
  };

  const [all, mine] = await Promise.all([countTab("all"), countTab("mine")]);
  return { counts: { all, mine }, isAdmin: actor.role === Role.ADMIN };
}

export async function getSolutions(filters: SolutionFilters) {
  const actor = await requireUser();
  const { tab, status, q } = filters;

  const where: Prisma.SolutionWhereInput = {
    AND: [
      solutionScope(actor),
      tabScope(actor, tab),
      status ? { status } : {},
      q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { plainText: { contains: q, mode: "insensitive" } },
            ],
          }
        : {},
    ],
  };

  const total = await prisma.solution.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);

  const solutions = await prisma.solution.findMany({
    where,
    select: {
      id: true,
      title: true,
      plainText: true,
      status: true,
      reviewNote: true,
      updatedAt: true,
      author: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return { solutions, page, pageCount };
}

export async function getSolution(id: string) {
  const actor = await requireUser();

  return prisma.solution.findFirst({
    where: { AND: [solutionScope(actor), { id }] },
    include: { author: { select: { id: true, name: true } } },
  });
}