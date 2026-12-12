import { UsersRound, UserPlus } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default function TeamsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="الفرق"
        description="إدارة فرق العمل وتعيين المشرفين وتنظيم أعضاء كل فريق."
        icon={UsersRound}
      />

      <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <UsersRound className="size-6 text-muted-foreground" />
        </div>

        <div className="space-y-1">
          <h3 className="font-semibold">لا توجد فرق بعد</h3>
          <p className="text-sm text-muted-foreground">
            ابدأ بإنشاء فريق جديد وتعيين المشرف المسؤول عنه.
          </p>
        </div>

        <Button asChild>
          <Link href="/teams/new-team">
            <UserPlus className="size-4" />
            إنشاء فريق
          </Link>
        </Button>
      </div>
    </div>
  );
}