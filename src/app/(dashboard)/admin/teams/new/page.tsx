import { UsersRound } from "lucide-react";

import { getUsers } from "@/actions/get-actions";
import { TeamForm } from "@/components/admin/team-form";
import { PageHeader } from "@/components/shared/page-header";
import { FormCard } from "@/components/admin/form-card";

export const metadata = { title: "فريق جديد | سند الأفاضل" };

export default async function NewTeamPage() {
  const { items: supervisors } = await getUsers({ role: "SUPERVISOR" });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="فريق جديد"
        description="أنشئ فريقًا وعيّن له المشرف المسؤول. يمكن ربط الفريق بالمشاريع لاحقًا."
        icon={UsersRound}
        backHref="/admin/teams"
        backLabel="العودة إلى الفرق"
      />

      <FormCard
        title="بيانات الفريق"
        description="أدخل اسم الفريق واختر المشرف المسؤول."
        icon={<UsersRound className="size-5" />}
      >
        <TeamForm supervisors={supervisors} />
      </FormCard>
    </div>
  );
}