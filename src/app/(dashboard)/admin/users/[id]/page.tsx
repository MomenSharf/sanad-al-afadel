import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Briefcase, IdCard, Mail, Pencil, Phone } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-lib/session";
import { getUser } from "@/lib/queries/users";
import { Actor } from "next/font/google";

const roleLabels: Record<string, string> = {
  ADMIN: "مدير النظام",
  SUPERVISOR: "مشرف",
  COLLECTOR: "محصل",
  MANAGER: "مدير (اطلاع فقط)",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("\u200C"); // keeps Arabic letters from joining
}

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [actor, user] = await Promise.all([requireUser(), getUser(id)]);

  if (!user) notFound();

  const canEdit = actor.role?.toUpperCase() === "ADMIN";
  const role = user.role ?? "";

  const details = [
    { label: "البريد الإلكتروني", value: user.email, icon: Mail },
    { label: "رقم الهاتف", value: user.phone, icon: Phone },
    { label: "الرقم الوظيفي", value: user.employeeCode, icon: IdCard },
    { label: "المسمى الوظيفي", value: user.jobTitle, icon: Briefcase },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/users">
          <ArrowRight className="size-4" />
          رجوع للمستخدمين
        </Link>
      </Button>

      <Card className="overflow-hidden pt-0">
        <div className="h-28 bg-gradient-to-l from-primary/25 via-primary/10 to-transparent" />

        <CardContent className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-start">
          <Avatar className="-mt-16 size-24 ring-4 ring-card">
            <AvatarFallback className="bg-primary text-2xl font-bold text-primary-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="truncate text-2xl font-bold">{user.name}</h1>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <Badge variant="secondary">{roleLabels[role.toUpperCase()] ?? role}</Badge>
              <Badge variant={user.banned ? "destructive" : "outline"}>
                <span
                  className={`size-2 rounded-full ${user.banned ? "bg-current" : "bg-emerald-500"}`}
                />
                {user.banned ? "معطل" : "نشط"}
              </Badge>
             {actor.id === user.id && <Badge>You</Badge>}
            </div>
          </div>

          {canEdit && (
            <Button asChild className="w-full sm:w-auto">
              <Link href={`/admin/users/${id}/edit`}>
                <Pencil className="size-4" />
                تعديل
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>بيانات المستخدم</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 sm:grid-cols-2">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 rounded-lg border p-4">
                <div className="rounded-md bg-muted p-2">
                  <Icon className="size-5 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="break-all font-medium">
                    <bdi>{value || "—"}</bdi>
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}