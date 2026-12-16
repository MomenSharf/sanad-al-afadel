import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";

import { NewUserCard } from "@/components/admin/new-user-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth-lib/auth"; // Better Auth instance

import { getSessionUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";

export const metadata = { title: "New user | Sanad Al-Afadel" };

export default async function NewUserPage() {
  // Admin-only page (also enforce the role inside the server action)
  const user = await getSessionUser();

  if (!user || user.role !== "ADMIN") notFound();

  // Only active teams can be assigned to a new user
  const teams = await prisma.team.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <PageHeader
        title="إضافة مستخدم جديد"
        description="إنشاء حساب جديد وتحديد بيانات المستخدم وصلاحياته داخل النظام."
        icon={UserPlus}
        backHref="/admin/users"
        backLabel="العودة إلى المستخدمين"
      />

      <NewUserCard teams={teams} />
    </div>
  );
}
