import Link from "next/link";
import { UserPlus, Users } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export default function UsersPage() {
  return (
    <EmptyState
      icon={<Users />}
      title="لا يوجد مستخدمون بعد"
      description="ابدأ بإضافة أول مستخدم إلى النظام."
      action={
        <Button asChild>
          <Link href="/users/new-user">
            <UserPlus />
            إضافة مستخدم
          </Link>
        </Button>
      }
    />
  );
}
