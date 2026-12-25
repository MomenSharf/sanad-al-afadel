import { notFound } from "next/navigation";

import type { EditorContent } from "@/components/solutions/solution-block-editor";
import { SolutionForm } from "@/components/solutions/solution-form";
import { Role } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";
import { getSolution } from "@/lib/queries/solutions";

export default async function EditSolutionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const solution = await getSolution(id);

  if (!solution || solution.authorId !== user.id || user.role === Role.MANAGER) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">تعديل الحل</h1>
      <SolutionForm
        solution={{
          id: solution.id,
          title: solution.title,
          content: solution.content as EditorContent,
          status: solution.status,
        }}
      />
    </div>
  );
}