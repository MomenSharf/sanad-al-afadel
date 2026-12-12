import {
  Wrench,
  Calculator,
  FileSpreadsheet,
  FileSearch,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";

const tools = [
  {
    title: "أدوات Excel",
    description: "أدوات مساعدة لمعالجة جداول البيانات وتنظيمها.",
    icon: FileSpreadsheet,
    href: "/tools/excel",
  },
  {
    title: "الحاسبات",
    description: "إجراء العمليات الحسابية والنسب بسرعة ودقة.",
    icon: Calculator,
    href: "/tools/calculators",
  },
  {
    title: "مقارنة الملفات",
    description: "مقارنة البيانات بين الملفات واكتشاف الاختلافات.",
    icon: FileSearch,
    href: "/tools/compare",
  },
];

export default function ToolsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="الأدوات"
        description="أدوات مساعدة لتسهيل المهام اليومية ومعالجة البيانات وإنجاز العمل بكفاءة."
        icon={Wrench}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => (
          <Link key={tool.title} href={tool.href} className="group">
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-muted">
                    <tool.icon className="size-5 text-muted-foreground" />
                  </div>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold">{tool.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {tool.description}
                  </p>
                </div>

                <Badge variant="secondary">قريبًا</Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}