// app/admin/users/[id]/edit/page.tsx
import { notFound } from "next/navigation";
import { UserPen } from "lucide-react";

import { getTeams } from "@/actions/get-actions";
import { FormCard } from "@/components/admin/form-card";
import { UserForm } from "@/components/admin/user-form";
import { PageHeader } from "@/components/shared/page-header";
import prisma from "@/lib/prisma";

export const metadata = { title: "تعديل مستخدم | سند الأفاضل" };

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditUserPage({ params }: Props) {
  const { id } = await params;

  const [user, teams] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        employeeCode: true,
        phone: true,
        jobTitle: true,
        teamId: true,
        banned: true,
      },
    }),
    getTeams(),
  ]);


  if (!user) notFound();

  console.log(user);
  

  const { banned, ...resUser } = user;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="تعديل مستخدم"
        description={`تعديل بيانات ${user.name}.`}
        icon={UserPen}
        backHref="/admin/users"
        backLabel="العودة إلى المستخدمين"
      />

      <FormCard
        title="بيانات المستخدم"
        description="عدّل البيانات ثم احفظ التغييرات."
        icon={<UserPen className="size-5" />}
      >
        <UserForm teams={teams} user={{ isActive: !banned, ...resUser }}  />
      </FormCard>
    </div>
  );
}
