import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SuggestionCategory, SuggestionStatus } from "@/generated/prisma/enums";
// import { StatusSelect } from "./status-select";
// import { statusLabels } from "./status-labels";

type SuggestionCardProps = {
  suggestion: {
    id: string;
    title: string;
    description: string;
    reviewNote: string | null;
    category: SuggestionCategory;
    status: SuggestionStatus;
    createdAt: Date;
    author: { name: string };
  };
  categoryLabels: Record<SuggestionCategory, string>;
  isAdmin: boolean;
};

const dateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
});

export function SuggestionCard({
  suggestion,
  categoryLabels,
  isAdmin,
}: SuggestionCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-2">
          <h3 className="font-medium">{suggestion.title}</h3>
          <p className="whitespace-pre-line break-words text-sm text-muted-foreground">
            {suggestion.description}
          </p>
          {suggestion.reviewNote && (
            <p className="text-sm">ملاحظة المراجعة: {suggestion.reviewNote}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{categoryLabels[suggestion.category]}</Badge>
            <span className="text-xs text-muted-foreground">
              {suggestion.author.name} ·{" "}
              {dateFormat.format(suggestion.createdAt).replaceAll("-", "/")}
            </span>
          </div>
        </div>

        {/* {isAdmin ? (
          // <StatusSelect id={suggestion.id} status={suggestion.status} />
        ) : (
          // <Badge variant="secondary">{statusLabels[suggestion.status]}</Badge>
        )} */}
      </CardContent>
    </Card>
  );
}