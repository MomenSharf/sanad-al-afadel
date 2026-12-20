// app/admin/projects/[id]/edit/page.tsx
import { notFound } from "next/navigation";
import { FolderPen } from "lucide-react";

import { getTeams } from "@/actions/get-actions";
import { FormCard } from "@/components/admin/form-card";
import { ProjectForm } from "@/components/admin/project-form";
import { PageHeader } from "@/components/shared/page-header";
import prisma from "@/lib/prisma";

export const metadata = { title: "تعديل مشروع | سند الأفاضل" };

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditProjectPage({ params }: Props) {
  const { id } = await params;

  const [project, teams] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        teams: { select: { teamId: true } },
        isActive: true,
      },
    }),
    getTeams(),
  ]);

  if (!project) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="تعديل مشروع"
        description={`تعديل بيانات مشروع ${project.name}.`}
        icon={FolderPen}
        backHref="/admin/projects"
        backLabel="العودة إلى المشاريع"
      />

      <FormCard
        title="بيانات المشروع"
        description="عدّل البيانات ثم احفظ التغييرات."
        icon={<FolderPen className="size-5" />}
      >
        <ProjectForm
          teams={teams}
          project={{
            id: project.id,
            name: project.name,
            teamIds: project.teams.map((t) => t.teamId),
            isActive: project.isActive
          }}
        />
      </FormCard>
    </div>
  );
}
