import Link from "next/link";
import { ArrowLeft, Lightbulb, MessageSquarePlus } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SolutionsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="الحلول"
        description="حلول عملية مصممة لتسهيل مهام المحصلين وتنظيم العمليات اليومية."
        icon={Lightbulb}
      />

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted">
            <Lightbulb className="size-7 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold">لا توجد حلول حاليًا</h2>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              لم تتم إضافة أي حلول بعد. شاركنا المشكلة التي تواجهك أو فكرتك،
              وساعدنا في تحديد الحلول القادمة.
            </p>
          </div>

          <Button asChild>
            <Link href="/suggestions">
              <MessageSquarePlus className="size-4" />
              اذهب إلى الاقتراحات
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}