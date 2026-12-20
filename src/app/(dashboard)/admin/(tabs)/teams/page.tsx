// app/admin/users/new/page.tsx
import { UserPlus } from "lucide-react";

import { getTeams } from "@/actions/get-actions";
import { PageHeader } from "@/components/shared/page-header";
import { UserForm } from "@/components/admin/user-form";
import { FormCard } from "@/components/admin/form-card";

export const metadata = { title: "مستخدم جديد | سند الأفاضل" };

export default async function NewUserPage() {
  const teams = await getTeams();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="مستخدم جديد"
        description="أنشئ حسابًا جديدًا وحدد صلاحيته والفريق التابع له."
        icon={UserPlus}
        backHref="/admin/users"
        backLabel="العودة إلى المستخدمين"
      />

      <FormCard
        title="بيانات المستخدم"
        description="أدخل بيانات الحساب والمعلومات الوظيفية."
        icon={<UserPlus className="size-5" />}
      >
        <UserForm teams={teams} />
      </FormCard>
    </div>
  );
}