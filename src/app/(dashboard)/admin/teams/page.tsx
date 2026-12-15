import Link from "next/link";
import { Plus, Users } from "lucide-react";

// TODO: adjust the action name / path to your real teams getter.
import { getTeams } from "@/actions/get-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

import { TeamsTable } from "@/components/admin/teams-table";

export default async function TeamsPage() {
  const teams = await getTeams();

  if (teams.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title="لا توجد فرق بعد"
        description="ابدأ بإنشاء أول فريق وتعيين مشرف له."
        action={
          <Button asChild>
            <Link href="/teams/new-team">
              <Plus />
              إنشاء فريق
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="py-4">


      <TeamsTable teams={teams} />
    </div>
  );
}
