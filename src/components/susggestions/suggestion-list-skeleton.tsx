export function SuggestionListSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-label="جارٍ التحميل">
      {[1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse space-y-4 rounded-xl border p-5">
          <div className="h-5 w-24 rounded-full bg-muted" />
          <div className="h-5 w-1/2 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-2/3 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}