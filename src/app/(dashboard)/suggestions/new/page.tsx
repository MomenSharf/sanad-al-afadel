import { Lightbulb } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CreateSuggestionForm } from "@/components/susggestions/create-suggestion-form";

export default function NewSuggestionPage() {
  return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col justify-center space-y-6">
      <PageHeader
        title="إضافة اقتراح"
        description="اكتب فكرتك بوضوح لتسهيل مراجعتها."
        icon={Lightbulb}
      />
      <Card className="max-w-2xl">
        <CardContent className="p-5">
          <CreateSuggestionForm />
        </CardContent>
      </Card>
    </div>
  );
}