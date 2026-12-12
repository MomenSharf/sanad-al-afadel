"use client"

import { useDir } from "./direction"

import * as React from "react"
import type { Table } from "@tanstack/react-table"
import { Columns3, Download, PlusCircle, Search, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ConfirmDialog } from "./confirm-dialog"
import type {
  ActionConfirm,
  BulkAction,
  DataTableLabels,
  FilterConfig,
} from "./types"

/* -------------------------------------------------------------------------- */

function SearchInput<T>({
  table,
  placeholder,
}: {
  table: Table<T>
  placeholder: string
}) {
  const globalFilter = (table.getState().globalFilter as string | undefined) ?? ""
  const [value, setValue] = React.useState(globalFilter)

  // Debounce typing -> table state.
  React.useEffect(() => {
    if (value === globalFilter) return
    const t = setTimeout(() => table.setGlobalFilter(value), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  // Keep in sync when state is reset from outside.
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(globalFilter)
  }, [globalFilter])

  return (
    <div className="relative w-full sm:w-64">
      <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="h-8 ps-8"
      />
    </div>
  )
}

function FacetedFilter<T>({
  table,
  config,
  labels,
}: {
  table: Table<T>
  config: FilterConfig
  labels: DataTableLabels
}) {
  const dir = useDir()
  const column = table.getColumn(config.columnKey)
  const selected = (column?.getFilterValue() as string[] | undefined) ?? []

  return (
    <DropdownMenu dir={dir}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 border-dashed">
          <PlusCircle className="size-4" />
          {config.label}
          {selected.length > 0 ? (
            <Badge variant="secondary" className="rounded-sm px-1.5 font-normal">
              {selected.length}
            </Badge>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuLabel>{config.label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {config.options.map((option) => {
          const Icon = option.icon
          return (
            <DropdownMenuCheckboxItem
              key={option.value}
              checked={selected.includes(option.value)}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={(checked) => {
                const next = checked
                  ? [...selected, option.value]
                  : selected.filter((v) => v !== option.value)
                column?.setFilterValue(next.length ? next : undefined)
              }}
            >
              {Icon ? <Icon className="size-4 text-muted-foreground" /> : null}
              {option.label}
            </DropdownMenuCheckboxItem>
          )
        })}
        {selected.length > 0 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="justify-center"
              onSelect={() => column?.setFilterValue(undefined)}
            >
              {labels.clearFilter}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* -------------------------------------------------------------------------- */

interface ToolbarProps<T> {
  table: Table<T>
  labels: DataTableLabels
  enableSearch: boolean
  searchPlaceholder?: string
  filters: FilterConfig[]
  enableColumnVisibility: boolean
  enableExport: boolean
  onExport: () => void
  toolbarActions?: React.ReactNode
  selectedRows: T[]
  bulkActions: BulkAction<T>[]
  clearSelection: () => void
}

export function DataTableToolbar<T>({
  table,
  labels,
  enableSearch,
  searchPlaceholder,
  filters,
  enableColumnVisibility,
  enableExport,
  onExport,
  toolbarActions,
  selectedRows,
  bulkActions,
  clearSelection,
}: ToolbarProps<T>) {
  const [pendingBulk, setPendingBulk] = React.useState<BulkAction<T> | null>(null)
  const dir = useDir()

  const state = table.getState()
  const isFiltered = state.columnFilters.length > 0 || Boolean(state.globalFilter)
  const hideableColumns = table.getAllColumns().filter((c) => c.getCanHide())

  const confirmOf = (a: BulkAction<T> | null): ActionConfirm | undefined => {
    if (!a?.confirm) return undefined
    return typeof a.confirm === "function" ? a.confirm(selectedRows.length) : a.confirm
  }
  const pendingConfirm = confirmOf(pendingBulk)

  const runBulk = (a: BulkAction<T>) => {
    if (a.confirm) {
      setPendingBulk(a)
      return
    }
    void a.onClick(selectedRows, { clearSelection })
  }

  const hasToolbar =
    enableSearch ||
    filters.length > 0 ||
    enableColumnVisibility ||
    enableExport ||
    Boolean(toolbarActions)

  return (
    <div className="space-y-2">
      {hasToolbar ? (
        <div className="flex flex-wrap items-center gap-2">
          {enableSearch ? (
            <SearchInput
              table={table}
              placeholder={searchPlaceholder ?? labels.search}
            />
          ) : null}

          {filters.map((f) => (
            <FacetedFilter key={f.columnKey} table={table} config={f} labels={labels} />
          ))}

          {isFiltered ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2"
              onClick={() => {
                table.resetColumnFilters()
                table.setGlobalFilter("")
              }}
            >
              {labels.reset}
              <X className="size-4" />
            </Button>
          ) : null}

          <div className="ms-auto flex items-center gap-2">
            {toolbarActions}

            {enableExport ? (
              <Button variant="outline" size="sm" className="h-8" onClick={onExport}>
                <Download className="size-4" />
                {labels.export}
              </Button>
            ) : null}

            {enableColumnVisibility && hideableColumns.length > 0 ? (
              <DropdownMenu dir={dir}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8">
                    <Columns3 className="size-4" />
                    {labels.columns}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent  align="end" className="w-48">
                  <DropdownMenuLabel>{labels.columns}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {hideableColumns.map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      checked={column.getIsVisible()}
                      onSelect={(e) => e.preventDefault()}
                      onCheckedChange={(v) => column.toggleVisibility(!!v)}
                    >
                      {column.columnDef.meta?.label ?? column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>
      ) : null}

      {selectedRows.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/50 px-3 py-2">
          <span className="text-sm font-medium">
            {labels.selected(selectedRows.length)}
          </span>
          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={clearSelection}>
            {labels.clearSelection}
          </Button>
          <div className="ms-auto flex flex-wrap items-center gap-2">
            {bulkActions.map((a) => {
              const Icon = a.icon
              return (
                <Button
                  key={a.id}
                  size="sm"
                  className="h-8"
                  variant={a.variant === "destructive" ? "destructive" : "secondary"}
                  disabled={a.disabled?.(selectedRows)}
                  onClick={() => runBulk(a)}
                >
                  {Icon ? <Icon className="size-4" /> : null}
                  {a.label}
                </Button>
              )
            })}
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={pendingBulk !== null}
        onOpenChange={(open) => {
          if (!open) setPendingBulk(null)
        }}
        title={pendingConfirm?.title ?? ""}
        description={pendingConfirm?.description}
        confirmLabel={pendingConfirm?.confirmLabel ?? labels.confirm}
        cancelLabel={pendingConfirm?.cancelLabel ?? labels.cancel}
        destructive={pendingBulk?.variant === "destructive"}
        onConfirm={() => pendingBulk?.onClick(selectedRows, { clearSelection })}
      />
    </div>
  )
}
