import Link from "next/link";
import { UserPlus, Users } from "lucide-react";

import { getUsers } from "@/actions/get-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma/enums";
import { UsersTable } from "@/components/admin/users-table";


type Props = {
  searchParams: Promise<{
    search?: string;
    role?: Role;
    teamId?: string;
    page?: string;
    pageSize?: string;
  }>;
};

export default async function UsersPage({ searchParams }: Props) {
  const params = await searchParams;

  const { items, total } = await getUsers({
    search: params.search,
    role: params.role,
    teamId: params.teamId,
    page: params.page ? Number(params.page) : undefined,
    pageSize: params.pageSize ? Number(params.pageSize) : undefined,
  });

  if (total === 0) {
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

  return (
    <div className="py-4">
      
      <UsersTable users={items} />
    </div>
  );
}