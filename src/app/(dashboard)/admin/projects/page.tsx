import { BriefcaseBusiness, FolderKanban, Plus } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export default function ProjectsPage() {
  return (
  
      <EmptyState
        icon={<BriefcaseBusiness />}
        title="لا توجد مشاريع بعد"
        description="ابدأ بإنشاء مشروع جديد لإدارة أعمالك."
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
