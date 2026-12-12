"use client"

import * as React from "react"
import type { Column, ColumnDef } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { getColumnValue, renderCell } from "./cell-renderers"
import { RowActionsMenu } from "./row-actions"
import type { DataTableColumn, DataTableLabels, RowActionsProp } from "./types"

function SortableHeader<T>({
  column,
  title,
  align,
}: {
  column: Column<T, unknown>
  title: string
  align: "start" | "center" | "end"
}) {
  const sorted = column.getIsSorted()
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "h-8 gap-1.5 font-medium",
        align === "start" && "-ms-3",
        align === "end" && "-me-3"
      )}
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      {title}
      {sorted === "asc" ? (
        <ArrowUp className="size-3.5" />
      ) : sorted === "desc" ? (
        <ArrowDown className="size-3.5" />
      ) : (
        <ChevronsUpDown className="size-3.5 opacity-50" />
      )}
    </Button>
  )
}

interface BuildColumnsArgs<T> {
  columns: DataTableColumn<T>[]
  enableSelection: boolean
  rowActions?: RowActionsProp<T>
  labels: DataTableLabels
  locale: string
  timeZone: string
}

export function buildColumns<T>({
  columns,
  enableSelection,
  rowActions,
  labels,
  locale,
  timeZone,
}: BuildColumnsArgs<T>): ColumnDef<T, unknown>[] {
  const defs: ColumnDef<T, unknown>[] = []

  if (enableSelection) {
    defs.push({
      id: "__select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label={labels.selectAll}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          onClick={(e) => e.stopPropagation()}
          aria-label={labels.selectRow}
        />
      ),
      enableSorting: false,
      enableHiding: false,
      enableGlobalFilter: false,
      meta: { width: 40, className: "w-10" },
    })
  }

  for (const col of columns) {
    const align =
      col.align ??
      (col.type === "number" || col.type === "currency" ? "end" : "start")

    defs.push({
      id: col.key,
      accessorFn: (row) => getColumnValue(row, col),
      header: col.sortable
        ? ({ column }) => (
            <SortableHeader column={column} title={col.header} align={align} />
          )
        : col.header,
      cell: ({ row }) => renderCell(col, row.original, col.header, {
        locale,
        timeZone,
        yes: labels.yes,
        no: labels.no,
      }),
      enableSorting: !!col.sortable,
      enableHiding: col.hideable !== false,
      filterFn: (row, id, value: string[]) => {
        if (!value?.length) return true
        const v = row.getValue(id)
        return Array.isArray(v)
          ? v.some((x) => value.includes(String(x)))
          : value.includes(String(v))
      },
      meta: {
        label: col.header,
        align,
        width: col.width,
        className: col.className,
        headerClassName: col.headerClassName,
      },
    })
  }

  if (rowActions) {
    defs.push({
      id: "__actions",
      header: () => <span className="sr-only">{labels.actions}</span>,
      cell: ({ row }) => (
        <RowActionsMenu row={row.original} actions={rowActions} labels={labels} />
      ),
      enableSorting: false,
      enableHiding: false,
      enableGlobalFilter: false,
      meta: { width: 48, className: "w-12" },
    })
  }

  return defs
}
