import { ClipboardList } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-lib/session";
import { getSuggestions } from "@/lib/queries/suggestions";
import { categoryLabels } from "@/lib/suggestions/labels";
import type { SuggestionFilters } from "@/lib/suggestions/search-params";

import { SuggestionCard } from "./suggestion-card";
import { SuggestionPagination } from "./suggestion-pagination";

export async function SuggestionList({
  filters,
}: {
  filters: SuggestionFilters;
}) {
  const user = await requireUser();
  const { suggestions, page, pageCount } = await getSuggestions(filters);

  if (suggestions.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center">
          <ClipboardList className="size-8 text-muted-foreground" />
          <h3 className="font-semibold">لا توجد اقتراحات هنا</h3>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {suggestions.map((s) => (
        <SuggestionCard
          key={s.id}
          suggestion={s}
          categoryLabels={categoryLabels}
          isAdmin={user.isAdmin}
        />
      ))}
      <SuggestionPagination {...filters} page={page} pageCount={pageCount} />
    </div>
  );
}
