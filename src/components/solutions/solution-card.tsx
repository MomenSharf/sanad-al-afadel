import { MessageSquareText } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { getSolutions } from "@/lib/queries/solutions";
import { statusLabels, statusStyles } from "@/lib/solutions/labels";

import { SolutionReviewDialog } from "./solution-review-dialog";

type Solution = Awaited<ReturnType<typeof getSolutions>>["solutions"][number];

export function SolutionCard({
  solution,
  isAdmin,
  isOwner,
}: {
  solution: Solution;
  isAdmin: boolean;
  isOwner: boolean;
}) {
  const { icon: Icon, variant } = statusStyles[solution.status];
  const canReview = isAdmin && solution.status === "PENDING";

  return (
    <Card className="group relative h-full gap-4 rounded-2xl transition duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-within:border-primary/40 motion-reduce:hover:translate-y-0">
      <CardHeader className="gap-3">
        <Badge variant={variant} className="w-fit gap-1.5 rounded-full">
          <Icon className="size-3.5" />
          {statusLabels[solution.status]}
        </Badge>
        <CardTitle className="line-clamp-2 text-lg leading-relaxed">
          {/* after:inset-0 makes the whole card clickable */}
          <Link
            href={`/solutions/${solution.id}`}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {solution.title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="line-clamp-3 text-sm leading-7 text-muted-foreground">
          {solution.plainText || "لا يوجد وصف"}
        </p>

        {(isOwner || isAdmin) && solution.reviewNote && (
          <div className="flex gap-2 rounded-xl bg-muted p-3 text-sm leading-6">
            <MessageSquareText className="mt-1 size-4 shrink-0 text-muted-foreground" />
            <p className="line-clamp-2">
              <span className="font-medium">ملاحظة المراجعة: </span>
              {solution.reviewNote}
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex-wrap justify-between gap-3 border-t">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary"
          >
            {solution.author.name.trim().charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {solution.author.name}
            </p>
            <time
              dateTime={solution.updatedAt.toISOString()}
              className="text-xs text-muted-foreground"
            >
              {solution.updatedAt.toLocaleDateString("ar-EG", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Africa/Cairo",
              })}
            </time>
          </div>
        </div>

        {canReview && (
          // above the card link, so the button stays clickable
          <div className="relative z-10">
            <SolutionReviewDialog
              solution={{
                id: solution.id,
                title: solution.title,
                updatedAt: solution.updatedAt,
              }}
            />
          </div>
        )}
      </CardFooter>
    </Card>
  );
}