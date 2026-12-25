import { Lightbulb, Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { getSuggestionCounts } from "@/lib/queries/suggestions";
import { PageHeader } from "@/components/shared/page-header";
import { SuggestionTabs } from "@/components/susggestions/suggestion-tabs";
import { Button } from "@/components/ui/button";

export default async function SuggestionsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const counts = await getSuggestionCounts();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="الاقتراحات"
          description="شارك أفكارك للمساهمة في تطوير بيئة العمل."
          icon={Lightbulb}
        />
        <Button asChild>
          <Link href="/suggestions/new">
            <Plus className="size-4" />
            إضافة اقتراح
          </Link>
        </Button>
      </div>

      <SuggestionTabs counts={counts} />
      {children}
    </div>
  );
}