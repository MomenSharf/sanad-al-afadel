import { z } from "zod";

import { SuggestionStatus } from "@/generated/prisma/enums";

export const PAGE_SIZE = 10;

export const suggestionSearchSchema = z.object({
  tab: z.enum(["all", "mine"]).catch("all"),
  status: z.enum(SuggestionStatus).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});

export type SuggestionFilters = z.infer<typeof suggestionSearchSchema>;
export type SuggestionTab = SuggestionFilters["tab"];

export function suggestionsHref({ tab, status, page }: Partial<SuggestionFilters>) {
  const params = new URLSearchParams();
  if (tab === "mine") params.set("tab", tab);
  if (status) params.set("status", status);
  if (page && page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `/suggestions?${query}` : "/suggestions";
}