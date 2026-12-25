import { Suspense } from "react";

import { solutionSearchSchema } from "@/lib/solutions/search-params";
import { SolutionList } from "@/components/solutions/solution-list";
import { SolutionListSkeleton } from "@/components/solutions/solution-list-skeleton";

export default async function SolutionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = solutionSearchSchema.parse(await searchParams);

  return (
    <Suspense key={JSON.stringify(filters)} fallback={<SolutionListSkeleton />}>
      <SolutionList filters={filters} />
    </Suspense>
  );
}