import {
  Activity,
  ArrowUpLeft,
  ArrowUpRight,
  Clock3,
  Lightbulb,
  MessageSquarePlus,
  Users,
  Wrench,
} from "lucide-react";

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

const stats = [
  {
    title: "إجمالي الموظفين",
    value: "128",
    description: "الموظفون المسجلون",
    icon: Users,
  },
  {
    title: "الأدوات المتاحة",
    value: "12",
    description: "أداة لخدمة العمليات",
    icon: Wrench,
  },
  {
    title: "الحلول المنشورة",
    value: "24",
    description: "حلول وإرشادات عملية",
    icon: Lightbulb,
  },
  {
    title: "الاقتراحات",
    value: "08",
    description: "اقتراحات قيد المراجعة",
    icon: MessageSquarePlus,
  },
];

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

const activities = [
  {
    title: "إضافة أداة جديدة",
    description: "تمت إضافة أداة معالجة البيانات.",
    time: "منذ 15 دقيقة",
    type: "الأدوات",
  },
  {
    title: "نشر حل تشغيلي جديد",
    description: "تم نشر دليل معالجة المشكلات الشائعة.",
    time: "منذ ساعة",
    type: "الحلول",
  },
  {
    title: "اقتراح جديد",
    description: "تم استلام اقتراح لتحسين سير العمل.",
    time: "منذ 3 ساعات",
    type: "الاقتراحات",
  },
];

export default function DashboardPage() {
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
          <a href="/tools">
            استكشف الأدوات
            <ArrowUpLeft className="size-4" />
          </a>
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
                    <a href={action.href}>
                      استكشف القسم
                      <ArrowUpRight className="size-4" />
                    </a>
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
              {activities.map((activity,) => (
                <div key={activity.title} className="flex items-start gap-3">
                  <div className="mt-1 size-2 shrink-0 rounded-full bg-primary" />

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <Badge variant="secondary">{activity.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {activity.description}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-muted-foreground">
                    {activity.time}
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
                <span>الأدوات المنشورة</span>
                <span className="font-medium">12 / 15</span>
              </div>
              <Progress value={80} />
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
                <a href="/suggestions">أرسل اقتراحاً</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
