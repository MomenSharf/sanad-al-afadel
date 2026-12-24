import { Suspense } from "react";
import Link from "next/link";
import { Plus, UsersRound } from "lucide-react";
import { getTeams } from "@/actions/get-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";

import { TeamsTable } from "@/components/admin/teams-table";

async function TeamsContent() {
  const teams = await getTeams();

  if (teams.length === 0) {
    return (
      <EmptyState
        icon={<UsersRound />}
        title="لا توجد فرق بعد"
        description="ابدأ بإنشاء أول فريق وإضافة الأعضاء إليه."
        action={
          <Button asChild>
            <Link href="/admin/teams/new">
              <Plus />
              إنشاء فريق
            </Link>
          </Button>
        }
      />
    );
  }

  return <TeamsTable teams={teams} />;
}

export default function TeamsPage() {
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
        <TeamsContent />
      </Suspense>
    </div>
  );
}