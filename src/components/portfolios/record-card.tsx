"use client";

import { useState } from "react";
import { Check, Copy, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = {
  columns: { key: string; label: string }[];
  data: Record<string, string>;
  className?: string;
};

export function RecordCard({ columns, data, className }: Props) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const titleColumn =
    columns.find((column) => /اسم|name/i.test(column.label)) ?? columns[0];

  const fields = columns.filter((column) => column.key !== titleColumn?.key);

  const getValue = (key: string) => data[key]?.trim() || "—";

  async function copyValue(key: string, label: string) {
    const value = getValue(key);

    if (value === "—") return;

    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`تم نسخ (${label}) بنجاح`);

      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      toast.error("تعذر نسخ القيمة");
    }
  }

  function CopyableValue({
    value,
    copyKey,
    className,
    copyLabel = "ألقيمة",
  }: {
    value: string;
    copyKey: string;
    className?: string;
    copyLabel?: string;
  }) {
    const isCopied = copiedKey === copyKey;
    const isEmpty = value === "—";

    return (
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              disabled={isEmpty}
              onClick={() => copyValue(copyKey, copyLabel)}
              className={cn(
                "group/value inline-flex max-w-full items-center gap-2 rounded-md text-start transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                !isEmpty &&
                  "cursor-pointer hover:text-primary active:scale-[0.98]",
                isEmpty && "cursor-default text-muted-foreground",
                className,
              )}
            >
              <bdi className="min-w-0 break-words">{value}</bdi>

              {!isEmpty && (
                <span
                  className={cn(
                    "shrink-0 text-muted-foreground transition-opacity",
                    isCopied
                      ? "opacity-100 text-emerald-600"
                      : "opacity-0 group-hover/value:opacity-100 group-focus-visible/value:opacity-100",
                  )}
                >
                  {isCopied ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </span>
              )}
            </button>
          </TooltipTrigger>

          <TooltipContent side="top" className="text-xs">
            {isCopied ? "Copied!" : "Click to copy"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Card
      className={cn(
        "group overflow-hidden rounded-xl border bg-card py-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
        className,
      )}
    >
      <CardContent className="p-0">
        <div className="flex min-w-0 items-center gap-3 border-b bg-muted/30 px-4 py-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UserRound className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            {titleColumn && (
              <p className="mb-0.5 text-xs font-medium text-muted-foreground">
                {titleColumn.label}
              </p>
            )}

            <h3 className="text-sm font-semibold leading-5">
              {titleColumn ? (
                <CopyableValue
                  value={getValue(titleColumn.key)}
                  copyKey={titleColumn.key}
                  copyLabel={titleColumn.label}
                />
              ) : (
                "—"
              )}
            </h3>
          </div>
        </div>

        {fields.length > 0 && (
          <dl className="grid grid-cols-2 divide-x divide-y divide-border/70 rtl:divide-x-reverse sm:grid-cols-3">
            {fields.map((column) => {
              const value = getValue(column.key);
              const isCopied = copiedKey === column.key;
              const isEmpty = value === "—";

              return (
                <TooltipProvider key={column.key} delayDuration={300}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        disabled={isEmpty}
                        onClick={() => copyValue(column.key, column.label)}
                        className={cn(
                          "group/cell flex min-w-0 flex-col items-start gap-1 px-4 py-3 text-start transition-colors",
                          "focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                          isEmpty
                            ? "cursor-default"
                            : "cursor-pointer hover:bg-primary/5 active:bg-primary/10",
                        )}
                      >
                        <span className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-medium text-muted-foreground">
                            {column.label}
                          </span>

                          {!isEmpty && (
                            <span
                              className={cn(
                                "shrink-0 transition-opacity",
                                isCopied
                                  ? "text-emerald-600 opacity-100"
                                  : "text-muted-foreground opacity-0 group-hover/cell:opacity-100 group-focus-visible/cell:opacity-100",
                              )}
                            >
                              {isCopied ? (
                                <Check className="size-3.5" />
                              ) : (
                                <Copy className="size-3.5" />
                              )}
                            </span>
                          )}
                        </span>

                        <span className="w-full break-words text-sm font-medium leading-5">
                          <bdi>{value}</bdi>
                        </span>
                      </button>
                    </TooltipTrigger>

                    <TooltipContent side="top">
                      {isEmpty
                        ? "لا توجد بيانات للنسخ"
                        : isCopied
                          ? "تم النسخ بنجاح"
                          : "اضغط للنسخ"}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </dl>
        )}
      </CardContent>
    </Card>
  );
}
