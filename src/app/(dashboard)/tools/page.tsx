import { ArrowUpRight, BookUser, Wrench } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const tools = [
  {
    title: "دليل العملاء",
    description: "تصفّح محافظ العملاء وابحث في بياناتهم بسهولة وسرعة.",
    badge: "للاطلاع فقط",
    icon: BookUser,
    href: "tools/portfolios",
  },
];

export default function ToolsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="الأدوات"
        description="أدوات مساعدة لتسهيل المهام اليومية وإنجاز العمل بكفاءة."
        icon={Wrench}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="h-full transition-colors group-hover:bg-muted/40">
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                    <tool.icon className="size-5 text-primary" />
                  </div>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:-translate-x-1 rtl:-scale-x-100" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold">{tool.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {tool.description}
                  </p>
                </div>

                <Badge variant="secondary">{tool.badge}</Badge>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}