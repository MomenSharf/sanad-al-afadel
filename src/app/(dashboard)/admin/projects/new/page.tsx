// app/admin/projects/new/page.tsx
import { FolderPlus } from "lucide-react";

import { getTeams } from "@/actions/get-actions";
import { ProjectForm } from "@/components/admin/project-form";
import { PageHeader } from "@/components/shared/page-header";
import { FormCard } from "@/components/admin/form-card";

export const metadata = { title: "مشروع جديد | سند الأفاضل" };

export default async function NewProjectPage() {
  const teams = await getTeams();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="مشروع جديد"
        description="أنشئ مشروعًا واختر الفرق التي ستعمل عليه. يرى أعضاء كل فريق مشاريع فريقهم."
        icon={FolderPlus}
        backHref="/admin/projects"
        backLabel="العودة إلى المشاريع"
      />

      <FormCard
        title="بيانات المشروع"
        description="أدخل اسم المشروع واختر الفرق المرتبطة به."
        icon={<FolderPlus className="size-5" />}
      >
        <ProjectForm teams={teams} />
      </FormCard>
    </div>
  );
}