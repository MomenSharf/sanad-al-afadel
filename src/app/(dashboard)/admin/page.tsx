import Link from "next/link";
import {
  FolderKanban,
  FolderPlus,
  UserCheck,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";

import { getOverview } from "@/actions/get-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// غيّر "ar-EG" إلى "en" إذا أردت الأرقام اللاتينية
const formatNumber = (n: number) => n.toLocaleString("ar-EG");

// عدّل الأدوار حسب نظامك
const ROLE_LABELS: Record<string, string> = {
  admin: "مدير النظام",
  manager: "مشرف",
  agent: "موظف",
  user: "مستخدم",
};

const actions = [
  {
    title: "إضافة مستخدم",
    description: "إنشاء حساب مستخدم جديد.",
    href: "/admin/users/new",
    icon: UserPlus,
  },
  {
    title: "إنشاء مشروع",
    description: "إنشاء مشروع وربط الفرق به.",
    href: "/admin/projects/new",
    icon: FolderPlus,
  },
  {
    title: "إنشاء فريق",
    description: "إنشاء فريق وتعيين المشرف المسؤول.",
    href: "/admin/teams/new",
    icon: UsersRound,
  },
];

export default async function AdminPage() {
  const overview = await getOverview();

  const stats = [
    {
      title: "المستخدمون",
      value: formatNumber(overview.users.total),
      description: `${formatNumber(overview.users.active)} نشط • ${formatNumber(
        overview.users.inactive,
      )} غير نشط`,
      icon: Users,
    },
    {
      title: "المشاريع",
      value: formatNumber(overview.projects),
      description: "إجمالي المشاريع الحالية",
      icon: FolderKanban,
    },
    {
      title: "الفرق",
      value: formatNumber(overview.teams),
      description: "إجمالي فرق العمل",
      icon: UsersRound,
    },
  ];

  const roles = Object.entries(overview.users.byRole).filter(
    ([, count]) => (count ?? 0) > 0,
  ) as [string, number][];

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">إجراءات سريعة</h2>
          <p className="text-sm text-muted-foreground">
            ابدأ بإضافة المستخدمين وتنظيم المشاريع وفرق العمل.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action) => (
            <Card
              key={action.title}
              className="transition-colors hover:bg-muted/40"
            >
              <CardContent className="flex items-start gap-4 p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <action.icon className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <h3 className="font-medium">{action.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {action.description}
                    </p>
                  </div>

                  <Button asChild variant="outline" size="sm">
                    <Link href={action.href}>ابدأ الآن</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
