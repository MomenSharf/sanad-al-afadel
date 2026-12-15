import { getColumnValue } from "./cell-renderers"
import type { DataTableColumn } from "./types"

type CellValue = string | number | boolean | Date | null

function toCellValue<T>(col: DataTableColumn<T>, value: unknown): CellValue {
  if (value === null || value === undefined) return null
  if (col.type === "badge") return col.options[String(value)]?.label ?? String(value)
  if (Array.isArray(value)) return value.join("; ")
  if (value instanceof Date) return value
  if (typeof value === "number" || typeof value === "boolean") return value
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

export async function exportToExcel<T>(
  rows: T[],
  columns: DataTableColumn<T>[],
  fileName: string,
  options: { rtl?: boolean } = {}
) {
  // Loaded on demand so exceljs isn't in the main bundle.
  const { default: ExcelJS } = await import("exceljs")

  const cols = columns.filter((c) => c.exportable !== false)
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet("Export", {
    views: [{ state: "frozen", ySplit: 1, rightToLeft: options.rtl ?? false }],
  })

  const data = rows.map((row) =>
    cols.map((c) => toCellValue(c, getColumnValue(row, c)))
  )

  // Header
  const headerRow = sheet.addRow(cols.map((c) => c.header))
  headerRow.font = { bold: true }
  headerRow.alignment = { vertical: "middle" }
  headerRow.eachCell((cell) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1F5F9" } }
    cell.border = { bottom: { style: "thin", color: { argb: "FFCBD5E1" } } }
  })

  // Body
  data.forEach((values) => sheet.addRow(values))

  // Column widths + date format
  cols.forEach((_, i) => {
    const column = sheet.getColumn(i + 1)
    let max = String(cols[i].header).length
    for (const values of data) {
      const v = values[i]
      const len = v instanceof Date ? 16 : v == null ? 0 : String(v).length
      if (len > max) max = len
    }
    column.width = Math.min(Math.max(max + 2, 10), 50)
    if (data.some((values) => values[i] instanceof Date)) {
      column.numFmt = "yyyy-mm-dd hh:mm"
    }
  })

  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: cols.length },
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const url = URL.createObjectURL(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
  )
  const a = document.createElement("a")
  a.href = url
  a.download = `${fileName}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}