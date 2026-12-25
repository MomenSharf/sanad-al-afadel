import { Suspense } from "react";


import { suggestionSearchSchema } from "@/lib/suggestions/search-params";
import { SuggestionListSkeleton } from "@/components/susggestions/suggestion-list-skeleton";
import { SuggestionList } from "@/components/susggestions/suggestion-list";

export default async function SuggestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = suggestionSearchSchema.parse(await searchParams);

  return (
    <Suspense key={JSON.stringify(filters)} fallback={<SuggestionListSkeleton />}>
      <SuggestionList filters={filters} />
    </Suspense>
  );
}