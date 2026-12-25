"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  action: string;
  columns: { key: string; label: string }[];
  defaultBy: string;
  defaultQuery: string;
};

export function PortfolioSearch({ action, columns, defaultBy, defaultQuery }: Props) {
  const [by, setBy] = useState(defaultBy);

  return (
    <Form action={action} className="space-y-3">
      <input type="hidden" name="by" value={by} />

      <div className="flex gap-2">
        <Input
          name="q"
          defaultValue={defaultQuery}
          placeholder="ابحث..."
          className="h-11 rounded-full px-5"
        />
        <SubmitButton />
      </div>

      <div className="flex flex-wrap gap-1">
        {[{ key: "", label: "الكل" }, ...columns].map((c) => (
          <Button
            key={c.key}
            type="button"
            size="sm"
            variant={by === c.key ? "secondary" : "ghost"}
            onClick={() => setBy(c.key)}
            className="rounded-full"
          >
            {c.label}
          </Button>
        ))}
      </div>
    </Form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="h-11 rounded-full px-5">
      <Search className={pending ? "size-4 animate-pulse" : "size-4"} />
      {pending ? "لحظة..." : "بحث"}
    </Button>
  );
}