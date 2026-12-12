
import { cn } from "cn";

type LogoProps = {
  containerClassName?: string;
  iconClassName?: string;
  nameClassName?: string;
  descriptionClassName?: string;
  stretch?: number;
};

export default function Logo({
  containerClassName,
  iconClassName,
  nameClassName,
  descriptionClassName,
  stretch = 3,
}: LogoProps) {
  const name = `ن${"ـ".repeat(Math.max(0, Math.floor(stretch)))}د`;

  return (
    <div
      dir="rtl"
      lang="ar"
      role="img"
      aria-label="سند الأفاضل"
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        containerClassName,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-10 shrink-0 place-items-center",
          "rounded-xl bg-primary text-xl font-bold",
          "text-primary-foreground shadow-sm",
          iconClassName,
        )}
      >
        س
      </span>

      <span
        aria-hidden="true"
        className="flex flex-col items-start leading-none"
      >
        <span
          className={cn(
            "text-lg font-extrabold tracking-tight",
            nameClassName,
          )}
        >
          {name}
        </span>

        <span
          className={cn(
            "mt-1.5 text-xs font-medium text-muted-foreground",
            descriptionClassName,
          )}
        >
          الأفاضل
        </span>
      </span>
    </div>
  );
}
