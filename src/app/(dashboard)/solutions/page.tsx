import Link from "next/link";
import {
  ArrowLeft,
  BellRing,
  Lightbulb,
  ListChecks,
  type LucideIcon,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Solution = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

// Test data. Use [] to see the empty state.
const solutions: Solution[] = [];

export default function SolutionsPage() {
  const hasSolutions = solutions.length > 0;

  return (
    <div dir="rtl" className="space-y-8">
      <PageHeader
        title="الحلول"
        description="حلول عملية مصممة لتسهيل مهام المحصلين وتنظيم العمليات اليومية."
        icon={Lightbulb}
      />

      <ShareProblem hasSolutions={hasSolutions} />

      {hasSolutions && (
        <ul className="grid gap-4 md:grid-cols-2">
          {solutions.map(({ id, title, description, icon: Icon }) => (
            <li key={id}>
              <Card className="group h-full rounded-2xl transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Icon className="size-8" aria-hidden />
                  </span>
                  <div className="space-y-2">
                    <h2 className="text-lg font-bold">{title}</h2>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ShareProblem({ hasSolutions }: { hasSolutions: boolean }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed p-4 text-center sm:flex-row sm:text-start">
      <div className="relative flex size-11 shrink-0 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-primary/20 motion-safe:animate-ping" />
        <span className="relative flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Lightbulb className="size-5" aria-hidden />
        </span>
      </div>

      <div className="flex-1 space-y-1">
        <h2 className="font-bold">
          {hasSolutions ? "لم تجد حلًا لمشكلتك؟ ✨" : "الحل القادم يبدأ منك ✨"}
        </h2>
        <p className="text-sm text-muted-foreground">
          شاركنا المشكلة التي تضيّع وقتك، وساعدنا في اختيار{" "}
          {hasSolutions ? "الحلول القادمة." : "أول الحلول."}
        </p>
      </div>

      <Button asChild className="group">
        <Link href="/problems/new">
          شاركنا مشكلتك
          <ArrowLeft
            className="size-4 transition-transform group-hover:-translate-x-1"
            aria-hidden
          />
        </Link>
      </Button>
    </div>
  );
}
