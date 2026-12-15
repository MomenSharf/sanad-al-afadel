"use client"

import * as React from "react"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnFiltersState,
  type FilterFn,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import { Inbox } from "lucide-react"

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
import { buildColumns } from "./build-columns"
import { DirectionProvider } from "./direction"
import { getCellValue } from "./cell-renderers"
import { DataTablePagination } from "./data-table-pagination"
import { DataTableToolbar } from "./data-table-toolbar"
import { exportToCsv } from "./export-csv"
import { defaultLabels } from "./labels"
import type { DataTableLabels, DataTableProps, DataTableState } from "./types"
import { exportToExcel } from "./export-to-excel"

const alignClass = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
} as const

// Search across every column value (arrays and booleans included).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const globalFilterFn: FilterFn<any> = (row, columnId, filterValue) => {
  const v = row.getValue(columnId)
  if (v === null || v === undefined) return false
  const text = Array.isArray(v) ? v.join(" ") : String(v)
  return text.toLowerCase().includes(String(filterValue).toLowerCase())
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  rowActions,
  bulkActions = [],
  filters = [],
  enableSelection = false,
  enableSearch = true,
  enableColumnVisibility = true,
  enableExport = false,
  exportFileName = "export",
  searchPlaceholder,
  toolbarActions,
  onRowClick,
  onSelectionChange,
  rowClassName,
  isLoading = false,
  emptyState,
  pageSizeOptions = [10, 20, 50, 100],
  defaultPageSize = 10,
  manual = false,
  rowCount,
  state,
  onStateChange,
  dir = "rtl",
  locale = "ar-EG",
  timeZone = "Africa/Cairo",
  labels: labelsProp,
  className,
}: DataTableProps<T>) {
  const labels: DataTableLabels = { ...defaultLabels, ...labelsProp }

  /* ------------------------------ table state ----------------------------- */

  const [sortingS, setSortingS] = React.useState<SortingState>([])
  const [paginationS, setPaginationS] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  })
  const [globalFilterS, setGlobalFilterS] = React.useState("")
  const [columnFiltersS, setColumnFiltersS] = React.useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(() =>
    Object.fromEntries(columns.filter((c) => c.defaultHidden).map((c) => [c.key, false]))
  )

  // Controlled values win over internal ones.
  const sorting = state?.sorting ?? sortingS
  const pagination = state?.pagination ?? paginationS
  const globalFilter = state?.globalFilter ?? globalFilterS
  const columnFilters = state?.columnFilters ?? columnFiltersS

  const emit = (patch: Partial<DataTableState>) =>
    onStateChange?.({ sorting, pagination, globalFilter, columnFilters, ...patch })

  const resolve = <V,>(u: V | ((old: V) => V), old: V): V =>
    typeof u === "function" ? (u as (old: V) => V)(old) : u

  const onSortingChange: OnChangeFn<SortingState> = (u) => {
    const next = resolve(u, sorting)
    setSortingS(next)
    emit({ sorting: next })
  }
  const onPaginationChange: OnChangeFn<PaginationState> = (u) => {
    const next = resolve(u, pagination)
    setPaginationS(next)
    emit({ pagination: next })
  }
  const onGlobalFilterChange: OnChangeFn<string> = (u) => {
    const next = resolve(u, globalFilter) ?? ""
    const page = { ...pagination, pageIndex: 0 }
    setGlobalFilterS(next)
    setPaginationS(page)
    emit({ globalFilter: next, pagination: page })
  }
  const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (u) => {
    const next = resolve(u, columnFilters)
    const page = { ...pagination, pageIndex: 0 }
    setColumnFiltersS(next)
    setPaginationS(page)
    emit({ columnFilters: next, pagination: page })
  }

  /* -------------------------------- columns ------------------------------- */

  const resolveRowId = React.useCallback(
    (row: T, index: number) =>
      getRowId
        ? getRowId(row, index)
        : String((row as { id?: string | number }).id ?? index),
    [getRowId]
  )

  const tableColumns = React.useMemo(
    () => buildColumns<T>({ columns, enableSelection, rowActions, labels, locale, timeZone }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [columns, enableSelection, rowActions, labelsProp, locale, timeZone]
  )

  /* -------------------------------- table --------------------------------- */

  const total = manual ? (rowCount ?? data.length) : undefined

  const table = useReactTable({
    data,
    columns: tableColumns,
    getRowId: resolveRowId,
    state: {
      sorting,
      pagination,
      globalFilter,
      columnFilters,
      rowSelection,
      columnVisibility,
    },
    onSortingChange,
    onPaginationChange,
    onGlobalFilterChange,
    onColumnFiltersChange,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    enableRowSelection: enableSelection,
    manualPagination: manual,
    manualSorting: manual,
    manualFiltering: manual,
    pageCount: manual ? Math.max(1, Math.ceil((total ?? 0) / pagination.pageSize)) : undefined,
    globalFilterFn,
    getColumnCanGlobalFilter: () => true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const totalRows = total ?? table.getFilteredRowModel().rows.length

  /* ------------------------------- selection ------------------------------ */

  // Remember selected row objects so selection survives page changes in server mode.
  const selectedCache = React.useRef(new Map<string, T>())
  const selectedRows = React.useMemo(() => {
    const next = new Map<string, T>()
    data.forEach((row, i) => {
      const id = resolveRowId(row, i)
      if (rowSelection[id]) next.set(id, row)
    })
    for (const id of Object.keys(rowSelection)) {
      if (!rowSelection[id] || next.has(id)) continue
      const cached = selectedCache.current.get(id)
      if (cached) next.set(id, cached)
    }
    selectedCache.current = next
    return Array.from(next.values())
  }, [data, rowSelection, resolveRowId])

  React.useEffect(() => {
    onSelectionChange?.(selectedRows)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRows])

  const clearSelection = React.useCallback(() => setRowSelection({}), [])

  /* -------------------------------- export -------------------------------- */

const handleExport = async () => {
  const visible = new Set(table.getVisibleLeafColumns().map((c) => c.id))
  const rows = table.getPrePaginationRowModel().rows.map((r) => r.original)
  await exportToExcel(
    rows,
    columns.filter((c) => visible.has(c.key)),
    exportFileName,
    { rtl: true } // drop this if your sheets are LTR
  )
}

  /* --------------------------------- render ------------------------------- */

  const rows = table.getRowModel().rows
  const visibleColumns = table.getVisibleLeafColumns()

  return (
    <DirectionProvider value={dir}>
    <div dir={dir} className={cn("w-full space-y-3", className)}>
      <DataTableToolbar
        table={table}
        labels={labels}
        enableSearch={enableSearch}
        searchPlaceholder={searchPlaceholder}
        filters={filters}
        enableColumnVisibility={enableColumnVisibility}
        enableExport={enableExport}
        onExport={handleExport}
        toolbarActions={toolbarActions}
        selectedRows={selectedRows}
        bulkActions={bulkActions}
        clearSelection={clearSelection}
      />

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => {
                  const meta = header.column.columnDef.meta
                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: meta?.width }}
                      className={cn(alignClass[meta?.align ?? "start"], meta?.headerClassName)}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              Array.from({ length: Math.min(pagination.pageSize, 8) }).map((_, i) => (
                <TableRow key={`skeleton-${i}`} className="hover:bg-transparent">
                  {visibleColumns.map((col) => (
                    <TableCell key={col.id}>
                      <Skeleton className="h-5 w-full max-w-32" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={cn(onRowClick && "cursor-pointer", rowClassName?.(row.original))}
                  onClick={
                    onRowClick
                      ? (e) => {
                          const target = e.target as HTMLElement
                          if (
                            target.closest(
                              "button,a,input,label,[role=checkbox],[role=menuitem]"
                            )
                          )
                            return
                          onRowClick(row.original)
                        }
                      : undefined
                  }
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(alignClass[meta?.align ?? "start"], meta?.className)}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={visibleColumns.length || 1} className="h-40 text-center">
                  {emptyState ?? (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Inbox className="size-8" />
                      <span className="text-sm">{labels.noResults}</span>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <DataTablePagination
        table={table}
        totalRows={totalRows}
        selectedCount={selectedRows.length}
        pageSizeOptions={pageSizeOptions}
        labels={labels}
      />
    </div>
    </DirectionProvider>
  )
}

// Re-exported so consumers can read cell values the same way the table does.
export { getCellValue }
