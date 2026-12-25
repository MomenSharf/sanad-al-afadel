import { ChevronLeft, ChevronRight } from "lucide-react";

import AppLink from "@/components/shared/app-link";
import { Button } from "@/components/ui/button";
import {
  suggestionsHref,
  type SuggestionFilters,
} from "@/lib/suggestions/search-params";
import { SolutionFilters, solutionsHref } from "@/lib/solutions/search-params";

export function SolutionPagination({
  tab,
  status,
  page,
  pageCount,
}: SolutionFilters & { pageCount: number }) {
  if (pageCount <= 1) return null;

  const renderButton = (target: number, disabled: boolean, isNext: boolean) => {
    const content = isNext ? (
      <>
        التالي
        <ChevronLeft className="size-4" />
      </>
    ) : (
      <>
        <ChevronRight className="size-4" />
        السابق
      </>
    );

    return disabled ? (
      <Button variant="outline" size="sm" disabled>
        {content}
      </Button>
    ) : (
      <Button asChild variant="outline" size="sm">
        <AppLink href={solutionsHref({ tab, status, page: target })}>
          {content}
        </AppLink>
      </Button>
    );
  };

  return (
    <nav className="flex items-center justify-between gap-3">
      {renderButton(page - 1, page <= 1, false)}
      <span className="text-sm tabular-nums text-muted-foreground">
        صفحة {page} من {pageCount}
      </span>
      {renderButton(page + 1, page >= pageCount, true)}
    </nav>
  );
}