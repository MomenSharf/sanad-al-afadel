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
type Counts = { all: StatusCounts | null; mine: StatusCounts };

const scopes: { value: SuggestionTab; label: string; icon: LucideIcon }[] = [
  { value: "all", label: "كل الاقتراحات", icon: Inbox },
  { value: "mine", label: "اقتراحاتي", icon: UserRound },
];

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

  const activeTab: SuggestionTab = counts.all ? tab : "mine";
  const activeCounts = counts[activeTab] ?? counts.mine;

  const chips = [
    {
      value: undefined,
      label: counts.all ? "كل الحالات" : "كل اقتراحاتي",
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
      {counts.all && (
        <nav aria-label="نطاق الاقتراحات" className="flex gap-6 border-b">
          {scopes.map(({ value, label, icon: Icon }) => (
            <Link
              key={value}
              href={suggestionsHref({ tab: value, status })}
              scroll={false}
              aria-current={activeTab === value ? "page" : undefined}
              className={cn(
                "-mb-px flex items-center gap-2 border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                focusRing,
                activeTab === value && "border-primary text-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">
                {countFor(counts[value] ?? counts.mine, status)}
              </span>
            </Link>
          ))}
        </nav>
      )}

      <nav
        aria-label="حالة الاقتراح"
        className="flex gap-2 overflow-x-auto p-1"
      >
        {chips.map(({ value, label, icon: Icon }) => (
          <Link
            key={value ?? "any"}
            href={suggestionsHref({ tab: activeTab, status: value })}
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
              {countFor(activeCounts, value)}
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
