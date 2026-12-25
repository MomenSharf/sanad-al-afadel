import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle>
            <Link href={`/solutions/${solution.id}`} className="hover:underline">
              {solution.title}
            </Link>
          </CardTitle>
          <Badge variant={variant}>
            <Icon className="size-3.5" />
            {statusLabels[solution.status]}
          </Badge>
        </div>
        <CardDescription>
          {solution.author.name} ·{" "}
          {solution.updatedAt.toLocaleDateString("ar-EG", {
            timeZone: "Africa/Cairo",
          })}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {solution.plainText}
        </p>

        {(isOwner || isAdmin) && solution.reviewNote && (
          <p className="rounded-md bg-muted p-3 text-sm">
            ملاحظة المراجعة: {solution.reviewNote}
          </p>
        )}

        {isAdmin && solution.status === "PENDING" && (
          <SolutionReviewDialog
            solution={{
              id: solution.id,
              title: solution.title,
              updatedAt: solution.updatedAt,
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}