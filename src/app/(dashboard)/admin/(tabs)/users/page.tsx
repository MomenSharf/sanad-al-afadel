import { Suspense } from "react";
import Link from "next/link";
import { UserPlus, Users } from "lucide-react";

import { getUsers } from "@/actions/get-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Role } from "@/generated/prisma/enums";
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton";
import { UsersTable } from "@/components/admin/users-table";

type SearchParams = {
  search?: string;
  role?: Role;
  teamId?: string;
  page?: string;
  pageSize?: string;
};

async function UsersContent({ params }: { params: SearchParams }) {
  const { items, total } = await getUsers({
    search: params.search,
    role: params.role,
    teamId: params.teamId,
    page: params.page ? Number(params.page) : undefined,
    pageSize: params.pageSize ? Number(params.pageSize) : undefined,
  });

  // لا تعرض EmptyState إلا إذا لم تكن هناك فلاتر، وإلا يختفي الجدول عند بحث بلا نتائج
  const hasFilters = Boolean(params.search || params.role || params.teamId);

  if (total === 0 && !hasFilters) {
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

  return <UsersTable users={items} />;
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <div className="py-4">
      {/* ضع PageHeader هنا إن أردته */}

      <Suspense
        key={JSON.stringify(params)}
        fallback={
          <DataTableSkeleton
            columnCount={6}
            cellWidths={["w-28", "w-40", "w-24", "w-20", "w-24", "w-16"]}
          />
        }
      >
        <UsersContent params={params} />
      </Suspense>
    </div>
  );
}