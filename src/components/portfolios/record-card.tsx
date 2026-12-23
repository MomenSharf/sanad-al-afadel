import { UserRound } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type Props = {
  columns: { key: string; label: string }[];
  data: Record<string, string>;
};

export function RecordCard({ columns, data }: Props) {
  // use the name column as the card title, or the first column
  const titleColumn =
    columns.find((c) => /اسم|name/i.test(c.label)) ?? columns[0];
  const fields = columns.filter((c) => c.key !== titleColumn.key);

  return (
    <Card className="overflow-hidden py-0">
      <CardContent className="p-0">
        <div className="flex items-center gap-3 border-b bg-muted/40 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <UserRound className="size-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{titleColumn.label}</p>
            <h3 className="break-words font-semibold">
              {data[titleColumn.key] || "—"}
            </h3>
          </div>
        </div>

        <dl className="grid gap-px bg-border sm:grid-cols-2">
          {fields.map((c) => (
            <div
              key={c.key}
              className="bg-card p-3 sm:last:odd:col-span-2"
            >
              <dt className="text-xs text-muted-foreground">{c.label}</dt>
              <dd className="mt-1 break-words text-sm font-medium">
                <bdi>{data[c.key] || "—"}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}