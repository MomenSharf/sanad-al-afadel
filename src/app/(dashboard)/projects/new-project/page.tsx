import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, FolderPlus } from "lucide-react";

import { getAdminUser } from "@/actions/_shared";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import { NewProjectCard } from "@/components/admin/new-project-card";

export const metadata = { title: "مشروع جديد | سند الأفاضل" };

export default async function NewProjectPage() {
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
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="مشروع جديد"
        description="أنشئ مشروعًا واختر الفرق التي ستعمل عليه. يرى أعضاء كل فريق مشاريع فريقهم."
        icon={FolderPlus}
        backHref="/admin/projects"
        backLabel="العودة إلى المشاريع"
      />
        <NewProjectCard teams={[]} />
    </div>
  );
}
