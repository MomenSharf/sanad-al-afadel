import { FolderPlus, FolderKanban } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default function ProjectsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="المشاريع"
        description="إدارة المشاريع وتنظيم الفرق المرتبطة بكل مشروع."
        icon={FolderKanban}
      />

      <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <FolderKanban className="size-6 text-muted-foreground" />
        </div>

        <div className="space-y-1">
          <h3 className="font-semibold">لا توجد مشاريع بعد</h3>
          <p className="text-sm text-muted-foreground">
            ابدأ بإنشاء مشروع جديد وتنظيم الفرق المشاركة فيه.
          </p>
        </div>

        <Button asChild>
          <Link href="/projects/new-project">
            <FolderPlus className="size-4" />
            إنشاء مشروع
          </Link>
        </Button>
      </div>
    </div>
  );
}