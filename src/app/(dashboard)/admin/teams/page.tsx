import Link from "next/link";
import { Network, Plus, UsersRound } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export default function TeamsPage() {
  return (
    <EmptyState
      icon={<Network />}
      title="لا توجد فرق بعد"
      description="ابدأ بإنشاء فريق جديد لتنظيم المستخدمين."
      action={
        <Button asChild>
          <Link href="/teams/new-team">
            <Plus className="size-4" />
            إنشاء فريق
          </Link>
        </Button>
      }
    />
  );
}
