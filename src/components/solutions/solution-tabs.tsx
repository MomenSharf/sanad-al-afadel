"use client";

import { Inbox, LayoutList, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import type { SolutionStatus } from "@/generated/prisma/enums";
import { statusLabels, statusStyles } from "@/lib/solutions/labels";
import {
  solutionSearchSchema,
  solutionsHref,
  visibleStatuses,
  type SolutionTab,
} from "@/lib/solutions/search-params";
import { cn } from "@/lib/utils";

type Counts = Record<SolutionTab, Record<SolutionStatus, number>>;

const scopes: { value: SolutionTab; label: string; icon: LucideIcon }[] = [
  { value: "all", label: "كل الحلول", icon: Inbox },
  { value: "mine", label: "حلولي", icon: UserRound },
];

const sum = (counts: Record<SolutionStatus, number>) =>
  Object.values(counts).reduce((total, n) => total + n, 0);

export function SolutionTabs({
  counts,
  isAdmin,
}: {
  counts: Counts;
  isAdmin: boolean;
}) {
  const searchParams = useSearchParams();
  const { tab, status } = solutionSearchSchema.parse(
    Object.fromEntries(searchParams),
  );
  const statuses = visibleStatuses(tab, isAdmin);

  const chips = [
    {
      value: undefined,
      label: "كل الحالات",
      icon: LayoutList,
      count: sum(counts[tab]),
    },
    ...statuses.map((value) => ({
      value,
      label: statusLabels[value],
      icon: statusStyles[value].icon,
      count: counts[tab][value],
    })),
  ];

  // keep the status only if the other tab has it
  const keepStatus = (next: SolutionTab) =>
    status && visibleStatuses(next, isAdmin).includes(status)
      ? status
      : undefined;

  return (
    <div className="space-y-3">
      <nav className="flex gap-6 border-b">
        {scopes.map(({ value, label, icon: Icon }) => {
          const kept = keepStatus(value);
          return (
            <Link
              key={value}
              href={solutionsHref({ tab: value, status: kept })}
              scroll={false}
              aria-current={tab === value ? "page" : undefined}
              className={cn(
                "-mb-px flex items-center gap-2 border-b-2 border-transparent pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                tab === value && "border-primary text-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">
                {kept ? counts[value][kept] : sum(counts[value])}
              </span>
            </Link>
          );
        })}
      </nav>

      {statuses.length > 0 && (
        <nav className="flex gap-2 overflow-x-auto pb-1">
          {chips.map(({ value, label, icon: Icon, count }) => (
            <Link
              key={value ?? "any"}
              href={solutionsHref({ tab, status: value })}
              scroll={false}
              aria-current={status === value ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                status === value &&
                  "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {label}
              <span className="tabular-nums opacity-70">{count}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}