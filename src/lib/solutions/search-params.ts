import type { z } from "zod";

import { SolutionStatus } from "@/generated/prisma/enums";
import { listSolutionsSchema } from "@/lib/validations/solutions";

export const solutionSearchSchema = listSolutionsSchema;

type SearchParams = z.output<typeof listSolutionsSchema>;
export type SolutionTab = SearchParams["tab"];

export function solutionsHref({ tab, status, q, page }: Partial<SearchParams>) {
  const query = new URLSearchParams();
  if (tab && tab !== "all") query.set("tab", tab);
  if (status) query.set("status", status);
  if (q) query.set("q", q);
  if (page && page > 1) query.set("page", String(page));

  return query.size ? `/solutions?${query}` : "/solutions";
}

export function visibleStatuses(tab: SolutionTab, isAdmin: boolean) {
  const all = Object.values(SolutionStatus);
  if (tab === "mine") return all;
  return isAdmin ? all.filter((s) => s !== SolutionStatus.DRAFT) : [];
}

export type SolutionFilters = SearchParams;