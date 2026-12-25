import { MessageSquareText } from "lucide-react";

import type { getSuggestions } from "@/lib/queries/suggestions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SuggestionCategory } from "@/generated/prisma/enums";
import { statusLabels, statusStyles } from "@/lib/suggestions/labels";
import { cn } from "@/lib/utils";

import { ReviewDialog } from "./review-dialog";

type SuggestionCardProps = {
  suggestion: Awaited<ReturnType<typeof getSuggestions>>["suggestions"][number];
  categoryLabels: Record<SuggestionCategory, string>;
  isAdmin: boolean;
};

const dateFormat = new Intl.DateTimeFormat("ar-EG", {
  timeZone: "Africa/Cairo",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function SuggestionCard({
  suggestion,
  categoryLabels,
  isAdmin,
}: SuggestionCardProps) {
  const {
    title,
    description,
    category,
    status,
    author,
    isOwner,
    createdAt,
    reviewNote,
    reviewer,
    reviewedAt,
  } = suggestion;
  const { icon: StatusIcon, badge } = statusStyles[status];

  return (
    <Card className="py-0 transition-colors hover:border-primary/30">
      <CardContent className="space-y-4 p-5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
            >
              {author.name.trim().charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {author.name}
                {isOwner && <span className="text-muted-foreground"> (أنت)</span>}
              </p>
              <p className="text-xs text-muted-foreground">
                {dateFormat.format(createdAt)}
              </p>
            </div>
          </div>

          <Badge className={cn("shrink-0 gap-1 border-transparent", badge)}>
            <StatusIcon className="size-3.5" />
            {statusLabels[status]}
          </Badge>
        </header>

        <div className="space-y-1.5">
          <h3 className="break-words font-semibold leading-snug">{title}</h3>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        {reviewNote && (
          <div className="space-y-1.5 rounded-lg border-s-2 border-primary bg-muted/50 p-3">
            <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <MessageSquareText className="size-3.5" />
              رد المراجعة
              {reviewer && <span>· {reviewer.name}</span>}
              {reviewedAt && <span>· {dateFormat.format(reviewedAt)}</span>}
            </p>
            <p className="whitespace-pre-line break-words text-sm">{reviewNote}</p>
          </div>
        )}

        <footer className="flex min-h-8 items-center justify-between gap-3 border-t pt-3">
          <Badge variant="secondary">{categoryLabels[category]}</Badge>
          {isAdmin && <ReviewDialog suggestion={suggestion} />}
        </footer>
      </CardContent>
    </Card>
  );
}