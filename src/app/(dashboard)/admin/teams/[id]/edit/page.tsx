// app/admin/teams/[id]/edit/page.tsx
import { notFound } from "next/navigation";
import { UserPen } from "lucide-react";

import { getUsers } from "@/actions/get-actions";
import { TeamForm } from "@/components/admin/team-form";
import { PageHeader } from "@/components/shared/page-header";
import prisma from "@/lib/prisma";
import { FormCard } from "@/components/admin/form-card";

export const metadata = { title: "تعديل فريق | سند الأفاضل" };

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditTeamPage({ params }: Props) {
  const { id } = await params;

  const [team, { items: supervisors }] = await Promise.all([
    prisma.team.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        supervisorId: true,
        isActive: true
      },
    }),
    getUsers({ role: "SUPERVISOR" }),
  ]);

  if (!team) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="تعديل فريق"
        description={`تعديل بيانات فريق ${team.name}.`}
        icon={UserPen}
        backHref="/admin/teams"
        backLabel="العودة إلى الفرق"
      />

      <FormCard
        title="بيانات الفريق"
        description="عدّل البيانات ثم احفظ التغييرات."
        icon={<UserPen className="size-5" />}
      >
        <TeamForm supervisors={supervisors} team={team} />
      </FormCard>
    </div>
  );
}