// app/admin/users/new/page.tsx
import { notFound } from "next/navigation";
import { UserPlus } from "lucide-react";

import { UserForm } from "@/components/admin/user-form";
import { FormCard } from "@/components/admin/form-card";
import { PageHeader } from "@/components/shared/page-header";
import { getSessionUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";

export const metadata = { title: "New user | Sanad Al-Afadel" };

export default async function NewUserPage() {
  const user = await getSessionUser();

  if (!user || user.role !== "ADMIN") notFound();

  const teams = await prisma.team.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="إضافة مستخدم جديد"
        description="إنشاء حساب جديد وتحديد بيانات المستخدم وصلاحياته داخل النظام."
        icon={UserPlus}
        backHref="/admin/users"
        backLabel="العودة إلى المستخدمين"
      />

      <FormCard
        title="بيانات المستخدم"
        description="أدخل البيانات الأساسية للمستخدم وحدد صلاحيته وفريقه."
      >
        <UserForm teams={teams} onSuccess={() => {}} />
      </FormCard>
    </div>
  );
}