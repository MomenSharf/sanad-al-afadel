import "server-only";

import { SuggestionStatus } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import {
  PAGE_SIZE,
  suggestionSearchSchema,
  type SuggestionFilters,
} from "@/lib/suggestions/search-params";

function countByStatus(
  groups: { status: SuggestionStatus; _count: { _all: number } }[],
) {
  const counts = Object.fromEntries(
    Object.values(SuggestionStatus).map((status) => [status, 0]),
  ) as Record<SuggestionStatus, number>;

  for (const group of groups) counts[group.status] = group._count._all;

  return counts;
}

export async function getSuggestionCounts() {
  const user = await requireUser();
  const isAdmin = user.role === "admin";

  const [all, mine] = await Promise.all([
    isAdmin
      ? prisma.suggestion.groupBy({ by: ["status"], _count: { _all: true } })
      : null,
    prisma.suggestion.groupBy({
      by: ["status"],
      where: { authorId: user.id },
      _count: { _all: true },
    }),
  ]);

  return { all: all ? countByStatus(all) : null, mine: countByStatus(mine) };
}

export async function getSuggestions(input: SuggestionFilters) {
  const user = await requireUser();
  const { tab, status, page } = suggestionSearchSchema.parse(input);

  const where = {
    ...(tab === "mine" && { author: { id: user.id } }),
    ...(status && { status }),
  };

  const total = await prisma.suggestion.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);

  const rows = await prisma.suggestion.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      status: true,
      reviewNote: true,
      reviewedAt: true,
      createdAt: true,
      author: { select: { id: true, name: true } },
      reviewer: { select: { name: true } },
    },
  });

  const suggestions = rows.map(
    ({ author, reviewNote, reviewedAt, reviewer, ...suggestion }) => {
      const isOwner = author.id === user.id;
      const canSeeReview = isOwner || Boolean(user.isAdmin);

      return {
        ...suggestion,
        author: { name: author.name },
        isOwner,
        reviewNote: canSeeReview ? reviewNote : null,
        reviewedAt: canSeeReview ? reviewedAt : null,
        reviewer: canSeeReview ? reviewer : null,
      };
    },
  );

  return { suggestions, page: currentPage, pageCount };
}
