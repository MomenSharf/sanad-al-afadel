import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BookUser, FolderOpen, Plus } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth-lib/session";
import { PortfolioCard } from "@/lib/portfolios/portfolio-card";
import prisma from "@/lib/prisma";

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeZone: "Africa/Cairo",
});

export default async function ClientDirectoryPage() {
  // Render on each request, so new portfolios show up immediately
  await connection();

  const user = await getSessionUser();

  const isAdmin = !!user?.isAdmin;

  const portfolios = await prisma.portfolio.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      description: true,
      rowsCount: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="محافظ العملاء"
          description="تصفّح المحافظ وابحث في بيانات العملاء بسهولة وسرعة، للاطلاع فقط."
          icon={BookUser}
        />

        {isAdmin && (
          <Button asChild>
            <Link href="/tools/portfolios/new">
              <Plus className="size-4" />
              إضافة محفظة
            </Link>
          </Button>
        )}
      </div>

      {portfolios.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <FolderOpen className="size-8 text-muted-foreground" />
          <p className="font-medium">لا توجد محافظ حتى الآن</p>
          <p className="text-sm text-muted-foreground">
            ستظهر المحافظ هنا بعد أن يضيفها مدير النظام.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {portfolios.map((portfolio) => (
            <PortfolioCard
              key={portfolio.id}
              portfolio={portfolio}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
