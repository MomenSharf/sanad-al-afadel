import Link from "next/link";
import { ClipboardList, Lightbulb, Plus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-lib/session";
import { getSuggestions } from "@/lib/queries/suggestions";
import { categoryLabels } from "@/lib/suggestions/labels";
import type { SuggestionFilters } from "@/lib/suggestions/search-params";

import { Button } from "../ui/button";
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
      <Card className="rounded-2xl border-dashed bg-gradient-to-b from-muted/50 to-transparent">
        <CardContent className="flex min-h-96 flex-col items-center justify-center p-8 text-center">
          <div aria-hidden className="relative mb-6">
            <span className="flex size-20 -rotate-6 items-center justify-center rounded-3xl border bg-background shadow-sm">
              <ClipboardList className="size-9 text-primary" />
            </span>
            <span className="absolute -end-3 -top-3 flex size-9 rotate-12 items-center justify-center rounded-xl border bg-background shadow-sm">
              <Lightbulb className="size-4 text-amber-500" />
            </span>
          </div>

          <h3 className="text-xl font-bold">لا توجد اقتراحات هنا</h3>
          <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
            ابدأ بكتابة أول اقتراح وشاركه مع فريقك.
          </p>

          <Button asChild className="mt-6 rounded-full px-6">
            <Link href="/suggestions/new">
              <Plus />
              إضافة اقتراح جديد
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {[...suggestions]
        .sort(
          (a, b) => Number(String(b.id) === "1") - Number(String(a.id) === "1"),
        )
        .map((s) => (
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
