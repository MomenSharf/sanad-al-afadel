import type { DataTableLabels } from "./types"

const arNumber = (n: number) => new Intl.NumberFormat("ar-EG").format(n)

/** Default. Arabic UI text with Arabic-Indic digits (٠١٢٣). */
export const arabicLabels: DataTableLabels = {
  search: "بحث...",
  columns: "الأعمدة",
  export: "تصدير",
  noResults: "لا توجد نتائج.",
  reset: "إعادة ضبط",
  clearSelection: "إلغاء التحديد",
  clearFilter: "مسح الفلتر",
  actions: "الإجراءات",
  rowsPerPage: "عدد الصفوف",
  cancel: "إلغاء",
  confirm: "تأكيد",
  selectAll: "تحديد الكل",
  selectRow: "تحديد الصف",
  firstPage: "الصفحة الأولى",
  prevPage: "الصفحة السابقة",
  nextPage: "الصفحة التالية",
  lastPage: "الصفحة الأخيرة",
  yes: "نعم",
  no: "لا",
  number: arNumber,
  selected: (n) => `تم تحديد ${arNumber(n)}`,
  // Arabic plural forms: 1, 2, 3-10, 11+
  totalRows: (n) =>
    n === 1
      ? "سجل واحد"
      : n === 2
        ? "سجلان"
        : n >= 3 && n <= 10
          ? `${arNumber(n)} سجلات`
          : `${arNumber(n)} سجل`,
  page: (p, c) => `صفحة ${arNumber(p)} من ${arNumber(c)}`,
}

/**
 * Want Latin digits (0123) in Arabic text? Override just the number formatter:
 *   labels={{ number: (n) => new Intl.NumberFormat("en-US").format(n) }}
 */

export const englishLabels: DataTableLabels = {
  search: "Search...",
  columns: "Columns",
  export: "Export",
  noResults: "No results found.",
  reset: "Reset",
  clearSelection: "Clear selection",
  clearFilter: "Clear filter",
  actions: "Actions",
  rowsPerPage: "Rows per page",
  cancel: "Cancel",
  confirm: "Confirm",
  selectAll: "Select all",
  selectRow: "Select row",
  firstPage: "First page",
  prevPage: "Previous page",
  nextPage: "Next page",
  lastPage: "Last page",
  yes: "Yes",
  no: "No",
  number: (n) => new Intl.NumberFormat("en-US").format(n),
  selected: (n) => `${n} selected`,
  totalRows: (n) => `${n} row${n === 1 ? "" : "s"}`,
  page: (p, c) => `Page ${p} of ${c}`,
}

export const defaultLabels: DataTableLabels = arabicLabels
