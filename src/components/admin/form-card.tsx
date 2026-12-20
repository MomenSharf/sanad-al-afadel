import * as React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type FormCardProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Optional icon shown beside the title, e.g. <FolderKanban className="size-5" /> */
  icon?: React.ReactNode;
  /** Optional content on the opposite side of the title (badge, button...). */
  action?: React.ReactNode;
  /** Optional footer area. */
  footer?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  /** Put your form here. */
  children: React.ReactNode;
};

/** Pure UI card for any create / update form. No logic. */
export function FormCard({
  title,
  description,
  icon,
  action,
  footer,
  className,
  contentClassName,
  children,
}: FormCardProps) {
  return (
    <Card className={cn("mx-auto w-full max-w-2xl overflow-hidden shadow-sm", className)}>
      <CardHeader className="border-b bg-muted/40">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {icon ? (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {icon}
              </div>
            ) : null}
            <div className="space-y-1">
              <CardTitle className="text-lg">{title}</CardTitle>
              {description ? <CardDescription>{description}</CardDescription> : null}
            </div>
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      </CardHeader>

      <CardContent className={cn("pt-6", contentClassName)}>{children}</CardContent>

      {footer ? <CardFooter className="border-t bg-muted/20">{footer}</CardFooter> : null}
    </Card>
  );
}
