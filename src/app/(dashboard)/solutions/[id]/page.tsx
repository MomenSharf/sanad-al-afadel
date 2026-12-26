import { ArrowRight, CalendarDays, MessageSquareText, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  SolutionBlockEditor,
  type EditorContent,
} from "@/components/solutions/solution-block-editor";
import { SolutionReviewDialog } from "@/components/solutions/solution-review-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";
import { getSolution } from "@/lib/queries/solutions";
import { statusLabels, statusStyles } from "@/lib/solutions/labels";

export default async function SolutionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const solution = await getSolution(id);
  if (!solution) notFound();

  const isOwner = solution.authorId === user.id;
  const canEdit = isOwner && user.role !== Role.MANAGER;
  const { icon: Icon, variant } = statusStyles[solution.status];

  return (
    <article className="min-h-dvh bg-background">
      <div className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-background/80 px-4 backdrop-blur">
        <Button asChild variant="ghost" size="sm">
          <Link href="/solutions">
            <ArrowRight />
            كل الحلول
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          {canEdit && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/solutions/${solution.id}/edit`}>
                <Pencil />
                تعديل
              </Link>
            </Button>
          )}
          {user.isAdmin && solution.status === "PENDING" && (
            <SolutionReviewDialog
              solution={{
                id: solution.id,
                title: solution.title,
                updatedAt: solution.updatedAt,
              }}
            />
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-4xl pt-10">
        <header className="px-4 sm:px-[54px]">
          <Badge variant={variant} className="gap-1.5 rounded-full px-3 py-1">
            <Icon className="size-3.5" />
            {statusLabels[solution.status]}
          </Badge>

          <h1 className="mt-4 text-3xl leading-normal font-bold wrap-break-word sm:text-4xl">
            {solution.title}
          </h1>

          <div className="mt-5 flex items-center gap-3 border-b pb-6">
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary"
            >
              {solution.author.name.trim().charAt(0)}
            </span>
            <div>
              <p className="text-sm font-medium">{solution.author.name}</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" />
                آخر تحديث{" "}
                <time dateTime={solution.updatedAt.toISOString()}>
                  {solution.updatedAt.toLocaleDateString("ar-EG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "Africa/Cairo",
                  })}
                </time>
              </p>
            </div>
          </div>

          {(isOwner || user.isAdmin) && solution.reviewNote && (
            <aside className="mt-6 flex gap-3 rounded-2xl bg-muted p-4">
              <MessageSquareText className="mt-1 size-5 shrink-0 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-semibold">ملاحظة المراجعة</p>
                <p className="text-sm leading-7 whitespace-pre-line">
                  {solution.reviewNote}
                </p>
              </div>
            </aside>
          )}
        </header>

        <div className="pt-6">
          <SolutionBlockEditor
            key={solution.updatedAt.toISOString()}
            initialContent={solution.content as EditorContent}
            editable={false}
          />
        </div>
      </div>
    </article>
  );
}