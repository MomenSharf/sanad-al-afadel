
import {
  Lightbulb,
  Plus,
  MessageSquareText,
  Clock,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const suggestions = [
  {
    title: "تحسين آلية توزيع العملاء",
    description: "اقتراح تطوير طريقة توزيع العملاء على المحصلين.",
    category: "تحسين العمليات",
    status: "قيد المراجعة",
    date: "2026/12/10",
  },
];

const stats = [
  {
    title: "إجمالي الاقتراحات",
    value: "—",
    icon: MessageSquareText,
  },
  {
    title: "قيد المراجعة",
    value: "—",
    icon: Clock,
  },
  {
    title: "تم تنفيذها",
    value: "—",
    icon: CheckCircle2,
  },
];

export default function SuggestionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="الاقتراحات"
        description="شارك أفكارك واقتراحاتك للمساهمة في تطوير بيئة العمل وتحسين العمليات اليومية."
        icon={Lightbulb}
      />

      <div className="flex flex-col justify-between gap-4 rounded-xl border bg-muted/30 p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="font-semibold">لديك فكرة للتطوير؟</h2>
          <p className="text-sm text-muted-foreground">
            شارك اقتراحك وساعدنا في تحسين طريقة العمل.
          </p>
        </div>

        <Button asChild>
          <Link href="/suggestions/new">
            <Plus className="size-4" />
            إضافة اقتراح
          </Link>
        </Button>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-semibold">{stat.value}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <stat.icon className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="font-semibold">أحدث الاقتراحات</h2>
            <p className="text-sm text-muted-foreground">
              تابع الاقتراحات وحالة مراجعتها.
            </p>
          </div>
        </div>

        {suggestions.length > 0 ? (
          <div className="space-y-3">
            {suggestions.map((suggestion) => (
              <Card key={suggestion.title}>
                <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <h3 className="font-medium">{suggestion.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {suggestion.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{suggestion.category}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {suggestion.date}
                      </span>
                    </div>
                  </div>

                  <Badge variant="secondary">{suggestion.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                <ClipboardList className="size-6 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold">لا توجد اقتراحات بعد</h3>
                <p className="text-sm text-muted-foreground">
                  كن أول من يشارك فكرة لتطوير العمل.
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/suggestions/new">
                  <Plus className="size-4" />
                  أضف اقتراحك
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
