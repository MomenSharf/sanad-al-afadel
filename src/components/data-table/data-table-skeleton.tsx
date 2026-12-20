import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

type DataTableSkeletonProps = {
  columnCount?: number
  rowCount?: number
  showToolbar?: boolean
  showSelection?: boolean
  showActions?: boolean
  showPagination?: boolean
  /** عرض كل عمود (مثال: ["w-10", "w-32", "w-24"]) لتقليد شكل الجدول الحقيقي */
  cellWidths?: string[]
  className?: string
}

export function DataTableSkeleton({
  columnCount = 5,
  rowCount = 8,
  showToolbar = true,
  showSelection = true,
  showActions = true,
  showPagination = true,
  cellWidths,
  className,
}: DataTableSkeletonProps) {
  const columns = Array.from({ length: columnCount })
  const rows = Array.from({ length: rowCount })

  return (
    <div className={cn("w-full space-y-4", className)}>
      {showToolbar && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-48 sm:w-64" />
            <Skeleton className="h-9 w-24" />
            <Skeleton className="hidden h-9 w-24 sm:block" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
      )}

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {showSelection && (
                <TableHead className="w-10">
                  <Skeleton className="size-4 rounded-sm" />
                </TableHead>
              )}
              {columns.map((_, i) => (
                <TableHead key={i}>
                  <Skeleton className={cn("h-4", cellWidths?.[i] ?? "w-24")} />
                </TableHead>
              ))}
              {showActions && (
                <TableHead className="w-12">
                  <Skeleton className="h-4 w-8" />
                </TableHead>
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.map((_, r) => (
              <TableRow key={r}>
                {showSelection && (
                  <TableCell>
                    <Skeleton className="size-4 rounded-sm" />
                  </TableCell>
                )}
                {columns.map((_, c) => (
                  <TableCell key={c}>
                    <Skeleton className={cn("h-4", cellWidths?.[c] ?? "w-24")} />
                  </TableCell>
                ))}
                {showActions && (
                  <TableCell>
                    <Skeleton className="size-8 rounded-md" />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {showPagination && (
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="size-9" />
            <Skeleton className="size-9" />
          </div>
        </div>
      )}
    </div>
  )
}