import React from "react";
import { cn } from "cn";

type LogoProps = {
  containerClassName?: string;
  iconClassName?: string;
   stretch?: number;
};

export default function Logo({ containerClassName, iconClassName, stretch }: LogoProps) {
  return (
    <div
      dir="rtl"
      lang="ar"
      role="img"
      aria-label="سند الأفاضل"
      className={cn("flex items-center gap-2", containerClassName)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-md bg-primary text-lg font-bold text-primary-foreground",
          iconClassName,
        )}
      >
        س
      </span>
      <span aria-hidden="true" className="flex flex-col leading-tight">
        <span className="text-lg font-bold">ن{"ـ".repeat(stretch ?? 3)}د</span>
        <span className="text-xs text-muted-foreground">الأفاضل</span>
      </span>
    </div>
  );
}
