import { BookOpen, Lightbulb, Plus } from "lucide-react";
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
      <Card className="rounded-2xl border-dashed bg-gradient-to-b from-muted/50 to-transparent">
        <CardContent className="flex min-h-96 flex-col items-center justify-center p-8 text-center">
          <div aria-hidden className="relative mb-6">
            <span className="flex size-20 -rotate-6 items-center justify-center rounded-3xl border bg-background shadow-sm">
              <BookOpen className="size-9 text-primary" />
            </span>
            <span className="absolute -end-3 -top-3 flex size-9 rotate-12 items-center justify-center rounded-xl border bg-background shadow-sm">
              <Lightbulb className="size-4 text-amber-500" />
            </span>
          </div>

          <h3 className="text-xl font-bold">لا توجد حلول هنا</h3>
          <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
            ابدأ بكتابة أول حل وشاركه مع فريقك.
          </p>

          <Button asChild className="mt-6 rounded-full px-6">
            <Link href="/solutions/new">
              <Plus />
              إضافة حل جديد
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {solutions.map((s) => (
          <SolutionCard
            key={s.id}
            solution={s}
            isAdmin={user.isAdmin}
            isOwner={s.author.id === user.id}
          />
        ))}
      </div>
      <SolutionPagination {...filters} page={page} pageCount={pageCount} />
    </div>
  );
}
