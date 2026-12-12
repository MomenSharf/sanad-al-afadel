import { getColumnValue } from "./cell-renderers"
import type { DataTableColumn } from "./types"

function toText<T>(col: DataTableColumn<T>, value: unknown): string {
  if (value === null || value === undefined) return ""
  if (col.type === "badge") return col.options[String(value)]?.label ?? String(value)
  if (Array.isArray(value)) return value.join("; ")
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE"
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function escapeCell(text: string): string {
  // Neutralise spreadsheet formula injection (=, +, -, @).
  const safe = /^[=+\-@]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text
  return `"${safe.replace(/"/g, '""')}"`
}

/** Excel-friendly CSV (UTF-8 BOM so Arabic text opens correctly). */
export function exportToCsv<T>(
  rows: T[],
  columns: DataTableColumn<T>[],
  fileName: string
) {
  const cols = columns.filter((c) => c.exportable !== false)
  const header = cols.map((c) => escapeCell(c.header)).join(",")
  const lines = rows.map((row) =>
    cols.map((c) => escapeCell(toText(c, getColumnValue(row, c)))).join(",")
  )
  const csv = "﻿" + [header, ...lines].join("\r\n")

  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }))
  const a = document.createElement("a")
  a.href = url
  a.download = `${fileName}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
