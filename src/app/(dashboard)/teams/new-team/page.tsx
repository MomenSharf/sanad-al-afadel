import { UsersRound } from "lucide-react";

import { NewProjectCard } from "@/components/admin/new-project-card";
import { NewTeamCard } from "@/components/admin/new-team-card";
import { PageHeader } from "@/components/shared/page-header";

export const metadata = { title: "مشروع جديد | سند الأفاضل" };

export default async function NewTeamPage() {
  // Admin-only (the server action enforces this again)
  // const admin = await getAdminUser();
  // // if (!admin) notFound();

  // // Only active teams can be attached to a new project
  // const teams = await prisma.team.findMany({
  //   where: { isActive: true },
  //   select: { id: true, name: true },
  //   orderBy: { name: "asc" },
  // });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="فريق جديد"
        description="أنشئ فريقًا وعيّن له المشرف المسؤول. يمكن ربط الفريق بالمشاريع لاحقًا."
        icon={UsersRound}
        backHref="/admin/teams"
        backLabel="العودة إلى الفرق"
      />
      <NewTeamCard supervisors={[]} />
    </div>
  );
}
