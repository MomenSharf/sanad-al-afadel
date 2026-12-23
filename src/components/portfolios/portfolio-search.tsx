"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useState } from "react";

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
  const selected = columns.find((c) => c.key === by);

  return (
    <Form action={action} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          name="by"
          value={by}
          onChange={(e) => setBy(e.target.value)}
          aria-label="البحث حسب"
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">كل الأعمدة</option>
          {columns.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>

        <Input
          name="q"
          defaultValue={defaultQuery}
          placeholder={selected ? `ابحث بـ ${selected.label}...` : "ابحث في كل البيانات..."}
        />

        <Button type="submit">
          <Search className="size-4" />
          بحث
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        يمكنك البحث بـ: {columns.map((c) => c.label).join("، ")}
      </p>
    </Form>
  );
}