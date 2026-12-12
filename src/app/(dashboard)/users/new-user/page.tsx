import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";

import { NewUserCard } from "@/components/admin/new-user-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth"; // Better Auth instance

import prisma from "@/lib/prisma";

export const metadata = { title: "New user | Sanad Al-Afadel" };

export default async function NewUserPage() {
  // Admin-only page (also enforce the role inside the server action)
  // const session = await auth.api.getSession({ headers: await headers() });
  // if (!session) redirect("/login");
  // if (session.user.role !== "admin") notFound();

  // Only active teams can be assigned to a new user
  // const teams = await prisma.team.findMany({
  //   where: { isActive: true },
  //   select: { id: true, name: true },
  //   orderBy: { name: "asc" },
  // });

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="إضافة مستخدم جديد"
        description="إنشاء حساب جديد وتحديد بيانات المستخدم وصلاحياته داخل النظام."
        icon={UserPlus}
        backHref="/admin/users"
        backLabel="العودة إلى المستخدمين"
      />

      <div className="max-w-3xl mx-auto">
        <NewUserCard teams={[]} />
      </div>
    </div>
  );
}
