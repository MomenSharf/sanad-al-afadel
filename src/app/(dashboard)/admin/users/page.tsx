import { UserPlus, Users } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="المستخدمون"
        description="إدارة حسابات المستخدمين ومتابعة بياناتهم وصلاحياتهم داخل النظام."
        icon={Users}
      />

      <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <Users className="size-6 text-muted-foreground" />
        </div>

        <div className="space-y-1">
          <h3 className="font-semibold">لا يوجد مستخدمون بعد</h3>
          <p className="text-sm text-muted-foreground">
            ابدأ بإضافة أول مستخدم إلى النظام.
          </p>
        </div>

        <Button asChild>
          <Link href="/users/new-user">
            <UserPlus className="size-4" />
            إضافة مستخدم
          </Link>
        </Button>
      </div>
    </div>
  );
}