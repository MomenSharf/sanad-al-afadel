import {
  Activity,
  ArrowUpLeft,
  ArrowUpRight,
  Clock3,
  FolderKanban,
  Lightbulb,
  MessageSquarePlus,
  UserCheck,
  Users,
  UsersRound,
  Wrench,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getAdminOverview, getRecentActivity } from "@/actions/get-actions";

// Change this path to where your get-actions.ts lives

const quickActions = [
  {
    title: "الأدوات",
    description: "استخدم الأدوات المساعدة لإنجاز مهامك.",
    icon: Wrench,
    href: "/tools",
  },
  {
    title: "الحلول",
    description: "تصفح الحلول والشروحات التشغيلية.",
    icon: Lightbulb,
    href: "/solutions",
  },
  {
    title: "الاقتراحات",
    description: "شاركنا أفكارك لتطوير بيئة العمل.",
    icon: MessageSquarePlus,
    href: "/suggestions",
  },
];

function timeAgo(date: Date) {
  const rtf = new Intl.RelativeTimeFormat("ar-EG", { numeric: "auto" });
  const minutes = Math.round((date.getTime() - Date.now()) / 60_000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");

  return rtf.format(Math.round(hours / 24), "day");
}

export default async function DashboardPage() {
  const [overview, activities] = await Promise.all([
    getAdminOverview(),
    getRecentActivity(),
  ]);

  const { users, teams, projects } = overview;
  const activePercent = users.total
    ? Math.round((users.active / users.total) * 100)
    : 0;

  const stats = [
    {
      title: "إجمالي الموظفين",
      value: users.total,
      description: "الموظفون المسجلون",
      icon: Users,
    },
    {
      title: "الحسابات النشطة",
      value: users.active,
      description: `${users.inactive} حساب موقوف`,
      icon: UserCheck,
    },
    {
      title: "الفرق",
      value: teams,
      description: "الفرق النشطة",
      icon: UsersRound,
    },
    {
      title: "المشاريع",
      value: projects,
      description: "المشاريع النشطة",
      icon: FolderKanban,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-6 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Badge variant="secondary">لوحة العمليات</Badge>
          <h1 className="text-2xl font-bold tracking-tight">
            مرحباً بك في سند الأفاضل 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            منصتك المساعدة لتنظيم العمل وتسهيل المهام اليومية.
          </p>
        </div>

        <Button asChild>
          <Link href="/tools">
            استكشف الأدوات
            <ArrowUpLeft className="size-4" />
          </Link>
        </Button>
      </section>

      {/* Statistics */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">نظرة عامة</h2>
          <p className="text-sm text-muted-foreground">ملخص سريع عن المنصة.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>{stat.title}</CardDescription>
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold">الوصول السريع</h2>
          <p className="text-sm text-muted-foreground">
            انتقل مباشرة إلى القسم الذي تحتاجه.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => (
            <Card
              key={action.title}
              className="group transition-colors hover:border-primary/40"
            >
              <CardContent className="flex items-start gap-4 p-5">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <action.icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-semibold">{action.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>

                  <Button asChild variant="link" className="h-auto p-0 pt-2">
                    <Link href={action.href}>
                      استكشف القسم
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Activity and Information */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>آخر النشاطات</CardTitle>
                <CardDescription className="mt-1">
                  أحدث التحديثات على المنصة.
                </CardDescription>
              </div>
              <Activity className="size-5 text-muted-foreground" />
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-5">
              {activities.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  لا توجد نشاطات بعد.
                </p>
              )}

              {activities.map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="mt-1 size-2 shrink-0 rounded-full bg-primary" />

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{log.action}</p>
                      <Badge variant="secondary">{log.entityType}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      بواسطة {log.actor?.name ?? "غير معروف"}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-muted-foreground">
                    {timeAgo(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>معلومات المنصة</CardTitle>
            <CardDescription>نظرة على حالة الخدمات.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">حالة المنصة</span>
              <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10">
                <span className="me-1 size-1.5 rounded-full bg-emerald-500" />
                تعمل بشكل طبيعي
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>الحسابات النشطة</span>
                <span className="font-medium">
                  {users.active} / {users.total}
                </span>
              </div>
              <Progress value={activePercent} />
            </div>

            <div className="rounded-lg bg-muted/50 p-3">
              <div className="flex items-center gap-2">
                <Clock3 className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  هل تحتاج إلى مساعدة؟
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                يمكنك تصفح الحلول أو إرسال اقتراح لتحسين تجربة العمل.
              </p>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-3 w-full"
              >
                <Link href="/suggestions">أرسل اقتراحاً</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}