import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";

// TODO: adjust the action name / path to your real projects getter.
import { getProjects } from "@/actions/get-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

import { ProjectsTable } from "@/components/admin/projects-table";

export default async function ProjectsPage() {
  const projects = await getProjects();

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<FolderKanban />}
        title="لا توجد مشاريع بعد"
        description="ابدأ بإنشاء أول مشروع وإسناده إلى الفرق."
        action={
          <Button asChild>
            <Link href="/projects/new-project">
              <Plus />
              إنشاء مشروع
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="py-4">
   

      <ProjectsTable projects={projects} />
    </div>
  );
}