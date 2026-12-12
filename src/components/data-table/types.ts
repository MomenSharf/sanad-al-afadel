import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import type {
  ColumnFiltersState,
  PaginationState,
  RowData,
  SortingState,
} from "@tanstack/react-table"

/* -------------------------------------------------------------------------- */
/*  TanStack column meta (used for alignment / widths)                         */
/* -------------------------------------------------------------------------- */

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: "start" | "center" | "end"
    className?: string
    headerClassName?: string
    width?: number | string
    label?: string
  }
}

/* -------------------------------------------------------------------------- */
/*  Columns                                                                    */
/* -------------------------------------------------------------------------- */

export type BadgeTone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple"

export interface BadgeOption {
  label: string
  tone?: BadgeTone
  icon?: LucideIcon
}

interface ColumnBase<T> {
  /** Unique id. Also the property path ("customer.name") used to read the value. */
  key: string
  header: string
  /** Custom value reader. Overrides `key` path lookup. */
  accessor?: (row: T) => unknown
  sortable?: boolean
  /** Allow the user to hide this column from the "Columns" menu. Default true. */
  hideable?: boolean
  /** Start hidden (user can show it from the "Columns" menu). */
  defaultHidden?: boolean
  align?: "start" | "center" | "end"
  width?: number | string
  className?: string
  headerClassName?: string
  /** Include in CSV export. Default true. */
  exportable?: boolean
  /** Text shown when the value is empty. Default "—". */
  emptyText?: string
}

/**
 * The "what is in this cell" part. Used by columns AND by the parts of a
 * `group` column, so every type works in both places.
 */
export type CellTypeSpec<T> =
  (
    | {
        type?: "text"
        subtitle?: (row: T) => ReactNode
        maxWidth?: number | string
      }
    | { type: "number"; format?: Intl.NumberFormatOptions; locale?: string }
    | { type: "currency"; currency: string; locale?: string }
    | {
        type: "date"
        withTime?: boolean
        locale?: string
        format?: Intl.DateTimeFormatOptions
      }
    | { type: "badge"; options: Record<string, BadgeOption> }
    | { type: "boolean"; trueLabel?: string; falseLabel?: string }
    | {
        type: "image"
        alt?: (row: T) => string
        size?: number
        shape?: "square" | "rounded" | "circle"
      }
    | {
        type: "avatar"
        name: (row: T) => string
        image?: (row: T) => string | null | undefined
        subtitle?: (row: T) => ReactNode
      }
    | {
        type: "link"
        href: (row: T) => string
        external?: boolean
        label?: (row: T) => ReactNode
      }
    | { type: "progress"; max?: number }
    | { type: "tags"; max?: number; options?: Record<string, BadgeOption> }
    | { type: "custom"; cell: (row: T, value: unknown) => ReactNode }
    | {
        /**
         * Several typed parts in ONE cell. Each part has its own type + data.
         * Parts can themselves be groups (row of [image, stack of [text, text, badge]]).
         */
        type: "group"
        fields: CellField<T>[]
        /** "row" = side by side (default). "stack" = one under another. */
        layout?: "row" | "stack"
        gap?: number
        /** Cross-axis alignment. Default "center" for row, "start" for stack. */
        items?: "start" | "center" | "end"
      }
  )

/** One part inside a `group` column. `key` is optional (avatar/custom don't need it). */
export interface FieldBase<T> {
  /** Property path ("customer.name") used to read this part's value. */
  key?: string
  accessor?: (row: T) => unknown
  emptyText?: string
  /** Tailwind classes for this part, e.g. "font-medium" or "text-xs text-muted-foreground". */
  className?: string
  /** Hide this part when its value is empty (default true inside groups). */
  hideIfEmpty?: boolean
}

export type CellField<T> = FieldBase<T> & CellTypeSpec<T>

export type DataTableColumn<T> = ColumnBase<T> & CellTypeSpec<T>

/* -------------------------------------------------------------------------- */
/*  Actions                                                                    */
/* -------------------------------------------------------------------------- */

export interface ActionConfirm {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
}

export interface RowAction<T> {
  id: string
  label: string | ((row: T) => string)
  icon?: LucideIcon
  onClick?: (row: T) => void | Promise<void>
  variant?: "default" | "destructive"
  hidden?: (row: T) => boolean
  disabled?: (row: T) => boolean
  separatorBefore?: boolean
  shortcut?: string
  /** Show a confirmation dialog before running `onClick`. */
  confirm?: ActionConfirm
  /** Nested actions render as a submenu. */
  children?: RowAction<T>[]
}

/** Either a fixed list, or a function so every row can get its own menu. */
export type RowActionsProp<T> = RowAction<T>[] | ((row: T) => RowAction<T>[])

export interface BulkAction<T> {
  id: string
  label: string
  icon?: LucideIcon
  variant?: "default" | "destructive"
  onClick: (
    rows: T[],
    helpers: { clearSelection: () => void }
  ) => void | Promise<void>
  disabled?: (rows: T[]) => boolean
  confirm?: ActionConfirm | ((count: number) => ActionConfirm)
}

/* -------------------------------------------------------------------------- */
/*  Filters, state, labels, props                                              */
/* -------------------------------------------------------------------------- */

export interface FilterConfig {
  /** Column key to filter on. */
  columnKey: string
  label: string
  options: { label: string; value: string; icon?: LucideIcon }[]
}

export interface DataTableState {
  pagination: PaginationState
  sorting: SortingState
  globalFilter: string
  columnFilters: ColumnFiltersState
}

export interface DataTableLabels {
  search: string
  columns: string
  export: string
  noResults: string
  reset: string
  clearSelection: string
  clearFilter: string
  actions: string
  rowsPerPage: string
  cancel: string
  confirm: string
  selected: (count: number) => string
  totalRows: (total: number) => string
  page: (page: number, pageCount: number) => string
  selectAll: string
  selectRow: string
  firstPage: string
  prevPage: string
  nextPage: string
  lastPage: string
  yes: string
  no: string
  /** Formats every number the table shows (Arabic-Indic digits by default). */
  number: (n: number) => string
}

export interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]
  /** Stable id per row. Defaults to `row.id`, then the index. */
  getRowId?: (row: T, index: number) => string

  /** Row dropdown. Pass a function to build a different menu per row. */
  rowActions?: RowActionsProp<T>
  /** Buttons shown when one or more rows are selected. */
  bulkActions?: BulkAction<T>[]
  filters?: FilterConfig[]

  enableSelection?: boolean
  enableSearch?: boolean
  enableColumnVisibility?: boolean
  enableExport?: boolean
  exportFileName?: string
  searchPlaceholder?: string
  /** Extra buttons on the toolbar (e.g. "Add case"). */
  toolbarActions?: React.ReactNode

  onRowClick?: (row: T) => void
  onSelectionChange?: (rows: T[]) => void
  rowClassName?: (row: T) => string | undefined

  isLoading?: boolean
  emptyState?: React.ReactNode

  pageSizeOptions?: number[]
  defaultPageSize?: number

  /**
   * Server-side mode: sorting, filtering and pagination are NOT done in the
   * browser. Pass `rowCount` + `state` + `onStateChange` and fetch the page yourself.
   */
  manual?: boolean
  rowCount?: number
  state?: Partial<DataTableState>
  onStateChange?: (state: DataTableState) => void

  /** Default "rtl". Set "ltr" together with `labels={englishLabels}` for English. */
  dir?: "ltr" | "rtl"
  /** Default "ar-EG". Used for numbers, currency and dates. Use "ar-EG-u-nu-latn" for Latin digits. */
  locale?: string
  /** Default "Africa/Cairo". Dates are shown in this time zone. */
  timeZone?: string
  labels?: Partial<DataTableLabels>
  className?: string
}
