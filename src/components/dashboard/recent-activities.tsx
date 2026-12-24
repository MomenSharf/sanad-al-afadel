import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { getActionLabel, getEntityLabel } from "./labels";

export type Activity = {
  id: string;
  action: string;
  entityType: string;
  createdAt: Date | string;
  actor: { name: string | null } | null;
};

const relativeTime = new Intl.RelativeTimeFormat("ar-EG", { numeric: "auto" });

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

function timeAgo(date: Date | string) {
  const seconds = (new Date(date).getTime() - Date.now()) / 1000;

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relativeTime.format(Math.trunc(seconds / size), unit);
    }
  }

  return "الآن";
}

export function RecentActivities({ activities }: { activities: Activity[] }) {
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>آخر النشاطات</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-5">
          {activities.length === 0 && (
            <p className="text-sm text-muted-foreground">لا توجد نشاطات بعد.</p>
          )}

          {activities.map((log) => (
            <div key={log.id} className="flex items-start gap-3">
              <div className="mt-1 size-2 shrink-0 rounded-full bg-primary" />

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">
                    {getActionLabel(log.action)}
                  </p>
                  <Badge variant="secondary">
                    {getEntityLabel(log.entityType)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  بواسطة {log.actor?.name ?? "غير معروف"}
                </p>
              </div>

              <time
                dateTime={new Date(log.createdAt).toISOString()}
                title={new Date(log.createdAt).toLocaleString("ar-EG", {
                  timeZone: "Africa/Cairo",
                })}
                className="shrink-0 text-xs text-muted-foreground"
              >
                {timeAgo(log.createdAt)}
              </time>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}