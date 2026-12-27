"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Inbox, LayoutList, UserRound, type LucideIcon } from "lucide-react";

import { SuggestionStatus } from "@/generated/prisma/enums";
import { statusLabels, statusStyles } from "@/lib/suggestions/labels";
import {
  suggestionSearchSchema,
  suggestionsHref,
  type SuggestionTab,
} from "@/lib/suggestions/search-params";
import { cn } from "@/lib/utils";

type StatusCounts = Record<SuggestionStatus, number>;
type Counts = { isAdmin: boolean; all: StatusCounts; mine: StatusCounts };

const statuses = Object.values(SuggestionStatus);

// No status means the total of all statuses
const countFor = (counts: StatusCounts, status?: SuggestionStatus) =>
  status
    ? counts[status]
    : Object.values(counts).reduce((total, n) => total + n, 0);

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function SuggestionTabs({ counts }: { counts: Counts }) {
  const searchParams = useSearchParams();
  const { tab, status } = suggestionSearchSchema.parse(
    Object.fromEntries(searchParams),
  );

  // Non-admins only see approved suggestions in "all", so no status filter there
  const canFilter = (scope: SuggestionTab) =>
    counts.isAdmin || scope === "mine";

  const scopes: { value: SuggestionTab; label: string; icon: LucideIcon }[] = [
    {
      value: "all",
      label: counts.isAdmin ? "كل الاقتراحات" : "الاقتراحات المنفذة",
      icon: Inbox,
    },
    { value: "mine", label: "اقتراحاتي", icon: UserRound },
  ];

  const chips = [
    {
      value: undefined,
      label: counts.isAdmin ? "كل الحالات" : "كل اقتراحاتي",
      icon: LayoutList,
    },
    ...statuses.map((value) => ({
      value,
      label: statusLabels[value],
      icon: statusStyles[value].icon,
    })),
  ];

  return (
    <div className="space-y-3">
      <nav aria-label="نطاق الاقتراحات" className="flex gap-6 border-b">
        {scopes.map(({ value, label, icon: Icon }) => (
          <Link
            key={value}
            href={suggestionsHref({
              tab: value,
              status: canFilter(value) ? status : undefined,
            })}
            scroll={false}
            aria-current={tab === value ? "page" : undefined}
            className={cn(
              "-mb-px flex items-center gap-2 border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              focusRing,
              tab === value && "border-primary text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">
              {countFor(counts[value], canFilter(value) ? status : undefined)}
            </span>
          </Link>
        ))}
      </nav>

      {canFilter(tab) && (
        <nav
          aria-label="حالة الاقتراح"
          className="flex gap-2 overflow-x-auto p-1"
        >
          {chips.map(({ value, label, icon: Icon }) => (
            <Link
              key={value ?? "any"}
              href={suggestionsHref({ tab, status: value })}
              scroll={false}
              aria-current={status === value ? "true" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                focusRing,
                status === value &&
                  "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {label}
              <span className="tabular-nums opacity-70">
                {countFor(counts[tab], value)}
              </span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
