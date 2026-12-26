import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="جارٍ تحميل الحل"
      className="min-h-dvh bg-background"
    >
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-8 w-20" />
      </div>

      <div className="mx-auto w-full max-w-4xl pt-10">
        <div className="px-4 sm:px-[54px]">
          {/* status badge */}
          <Skeleton className="h-7 w-28 rounded-full" />

          {/* title */}
          <Skeleton className="mt-6 h-10 w-3/4" />

          {/* author */}
          <div className="mt-7 flex items-center gap-3 border-b pb-6">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>

          {/* content */}
          <div className="space-y-4 pt-8 pb-16">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-11/12" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="mt-8 h-7 w-1/3" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}
