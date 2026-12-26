import { ArrowRight, type LucideIcon } from "lucide-react";

import { Button } from "../ui/button";
import Link from "next/link";

interface PageHeaderProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  backHref?: string;
  backLabel?: string;
}

export function PageHeader({
  title,
  description,
  icon: Icon,
  backHref,
  backLabel = "العودة",
}: PageHeaderProps) {
  return (
    <div className="space-y-2">
      {backHref && (
        <Button asChild variant="ghost" size="sm" className="--2">
          <Link href={backHref}>
            <ArrowRight className="size-4" />
            {backLabel}
          </Link>
        </Button>
      )}
      <div className="flex items-center gap-2.5">
        {Icon && (
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
        )}

        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      </div>

      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
k