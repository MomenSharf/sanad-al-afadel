import { ArrowRight, Pencil } from "lucide-react";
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
    <article className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/solutions">
            <ArrowRight className="size-4" />
            كل الحلول
          </Link>
        </Button>

        <div className="flex gap-2">
          {canEdit && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/solutions/${solution.id}/edit`}>
                <Pencil className="size-4" />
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

      <header className="space-y-2">
        <Badge variant={variant}>
          <Icon className="size-3.5" />
          {statusLabels[solution.status]}
        </Badge>
        <h1 className="text-2xl font-bold">{solution.title}</h1>
        <p className="text-sm text-muted-foreground">
          {solution.author.name} ·{" "}
          {solution.updatedAt.toLocaleDateString("ar-EG", {
            timeZone: "Africa/Cairo",
          })}
        </p>
      </header>

      {(isOwner || user.isAdmin) && solution.reviewNote && (
        <p className="rounded-md bg-muted p-3 text-sm">
          ملاحظة المراجعة: {solution.reviewNote}
        </p>
      )}

      <div className="rounded-md border py-3">
        <SolutionBlockEditor
          key={solution.updatedAt.toISOString()}
          initialContent={solution.content as EditorContent}
          editable={false}
        />
      </div>
    </article>
  );
}