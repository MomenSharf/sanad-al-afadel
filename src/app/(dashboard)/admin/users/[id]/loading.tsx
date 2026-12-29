import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="جارٍ التحميل"
      className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6"
    >
      <Skeleton className="h-8 w-36" />

      <Card className="overflow-hidden pt-0">
        <Skeleton className="h-28 rounded-none" />

        <CardContent className="flex flex-col items-center gap-4 sm:flex-row sm:items-end">
          <div className="-mt-16 rounded-full bg-card p-1">
            <Skeleton className="size-24 rounded-full" />
          </div>

          <div className="flex flex-1 flex-col items-center gap-2 sm:items-start">
            <Skeleton className="h-8 w-48" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>

          <Skeleton className="h-9 w-full sm:w-24" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg border p-4">
              <Skeleton className="size-9" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-40 max-w-full" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}