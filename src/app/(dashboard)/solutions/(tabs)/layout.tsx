import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { SolutionTabs } from "@/components/solutions/solution-tabs";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";
import { getSolutionCounts } from "@/lib/queries/solutions";

export default async function SolutionsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();
  const { counts, isAdmin } = await getSolutionCounts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="الحلول"
          description="حلول عملية للمشكلات التي تواجه فريق العمل."
          icon={BookOpen}
        />
        {user.role !== Role.MANAGER && (
          <Button asChild>
            <Link href="/solutions/new">
              <Plus className="size-4" />
              إضافة حل
            </Link>
          </Button>
        )}
      </div>

      <SolutionTabs counts={counts} isAdmin={isAdmin} />
      {children}
    </div>
  );
}