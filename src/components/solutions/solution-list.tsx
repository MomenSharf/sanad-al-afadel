import { BookOpen } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-lib/session";
import { getSolutions } from "@/lib/queries/solutions";
import type { SolutionFilters } from "@/lib/solutions/search-params";

import { SolutionCard } from "./solution-card";
import { SolutionPagination } from "./solution-pagination";

export async function SolutionList({ filters }: { filters: SolutionFilters }) {
  const user = await requireUser();
  const { solutions, page, pageCount } = await getSolutions(filters);

  if (solutions.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center">
          <BookOpen className="size-8 text-muted-foreground" />
          <h3 className="font-semibold">لا توجد حلول هنا</h3>
          <Button asChild variant="outline" size="sm">
            <Link href="/suggestions">اذهب إلى الاقتراحات</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {solutions.map((s) => (
        <SolutionCard
          key={s.id}
          solution={s}
          isAdmin={user.isAdmin}
          isOwner={s.author.id === user.id}
        />
      ))}
      <SolutionPagination {...filters} page={page} pageCount={pageCount} />
    </div>
  );
}