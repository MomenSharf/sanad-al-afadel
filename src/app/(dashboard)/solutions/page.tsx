import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  Headset,
  Lightbulb,
  Target,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const solutionGroups = [
  {
    title: "حلول المحصلين",
    description:
      "أدوات وحلول تساعد المحصلين على متابعة مهامهم وتحسين أدائهم اليومي.",
    icon: Headset,
    solutions: [
      {
        title: "متابعة التحصيل",
        description: "متابعة عمليات التحصيل والمدفوعات ومراجعة النتائج.",
        icon: ClipboardCheck,
        href: "/solutions/collectors/collections",
      },
      {
        title: "حساب الحوافز",
        description: "حساب الحوافز ومراجعة الاستحقاقات اليومية.",
        icon: Calculator,
        href: "/solutions/collectors/incentives",
      },
      {
        title: "متابعة الأداء",
        description: "عرض مؤشرات الأداء ومتابعة تحقيق الأهداف.",
        icon: Target,
        href: "/solutions/collectors/performance",
      },
    ],
  },
  {
    title: "حلول العمليات",
    description:
      "حلول لتنظيم العمليات اليومية ومراجعة البيانات وإدارة فرق العمل.",
    icon: ClipboardCheck,
    solutions: [
      {
        title: "مراجعة الحوافز",
        description: "مراجعة استحقاقات المحصلين ومطابقة بيانات الحوافز.",
        icon: Calculator,
        href: "/solutions/operations/incentives",
      },
      {
        title: "مطابقة السدادات",
        description: "مطابقة بيانات السداد بين الأنظمة واكتشاف الاختلافات.",
        icon: FileSpreadsheet,
        href: "/solutions/operations/payments",
      },
      {
        title: "إسناد العملاء",
        description: "تنظيم توزيع العملاء على المحصلين والفرق.",
        icon: Users,
        href: "/solutions/operations/assignments",
      },
      {
        title: "تقرير إهدار الوقت",
        description: "تحليل الوقت ومراجعة الأنشطة وتحسين كفاءة العمل.",
        icon: Clock,
        href: "/solutions/operations/time-waste",
      },
    ],
  },
];

export default function SolutionsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="الحلول"
        description="حلول عملية مصممة لتسهيل مهام المحصلين وتنظيم العمليات اليومية."
        icon={Lightbulb}
      />

      {solutionGroups.map((group) => (
        <section key={group.title} className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
              <group.icon className="size-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h2 className="font-semibold">{group.title}</h2>
              <p className="text-sm text-muted-foreground">
                {group.description}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.solutions.map((solution) => (
              <Link key={solution.title} href={solution.href} className="group">
                <Card className="h-full transition-colors hover:bg-muted/40">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-muted">
                        <solution.icon className="size-5 text-muted-foreground" />
                      </div>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-semibold">{solution.title}</h3>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {solution.description}
                      </p>
                    </div>

                    <Badge variant="secondary">قريبًا</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
