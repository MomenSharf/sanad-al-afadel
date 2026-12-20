import { Suspense } from "react";
import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";
import { getProjects } from "@/actions/get-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";

import { ProjectsTable } from "@/components/admin/projects-table";

async function ProjectsContent() {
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

  return <ProjectsTable projects={projects} />;
}

export default function ProjectsPage() {
  return (
    <div className="py-4">

      <Suspense
        fallback={
          <DataTableSkeleton
            columnCount={5}
            cellWidths={["w-32", "w-24", "w-20", "w-24", "w-16"]}
          />
        }
      >
        <ProjectsContent />
      </Suspense>
    </div>
  );
}