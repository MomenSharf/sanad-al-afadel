import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function RecordsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid items-start gap-4 lg:grid-cols-2"
      role="status"
      aria-label="جاري التحميل"
    >
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} className="overflow-hidden py-0">
          <CardContent className="p-0">
            <div className="flex items-center gap-3 border-b bg-muted/40 p-4">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>

            <div className="grid gap-4 p-4 sm:grid-cols-2">
              {Array.from({ length: 6 }, (_, j) => (
                <div key={j} className="space-y-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}