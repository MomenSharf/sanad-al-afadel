# DataTable (Sanad Al-Afadel)

A reusable, props-driven table built on **shadcn/ui + TanStack Table v8**.
You describe columns and actions as data; the component does the rest.

## Install

```bash
bun add @tanstack/react-table@8 lucide-react   # v8 – this code is written for v8, not v9
bunx --bun shadcn@latest add table button checkbox dropdown-menu input badge avatar select alert-dialog skeleton
```

Imports assume the `@/` alias (`@/components/ui/*`, `@/lib/utils`) that shadcn sets up.

## Basic usage

```tsx
<DataTable
  data={cases}
  columns={[
    { key: "caseNo", header: "Case", sortable: true },
    { key: "customer.name", header: "Customer", type: "avatar",
      name: (r) => r.customer.name, image: (r) => r.customer.photo },
    { key: "status", header: "Status", type: "badge",
      options: { open: { label: "Open", tone: "info" } } },
    { key: "amount", header: "Amount", type: "currency", currency: "EGP", sortable: true },
  ]}
  rowActions={(row) => [
    { id: "view", label: "View", icon: Eye, onClick: (r) => router.push(`/cases/${r.id}`) },
    { id: "delete", label: "Delete", icon: Trash2, variant: "destructive",
      separatorBefore: true, confirm: { title: `Delete ${row.caseNo}?` },
      onClick: (r) => deleteCase(r.id) },
  ]}
  enableSelection
  bulkActions={[...]}
/>
```

See `cases-table.example.tsx` for a full example using every column type.

## Column types

| `type` | Reads value as | Extra options |
|---|---|---|
| `text` (default) | string | `subtitle(row)`, `maxWidth` |
| `number` | number | `format`, `locale` |
| `currency` | number | `currency`, `locale` |
| `date` | ISO string / Date / ms | `withTime`, `format`, `locale` |
| `badge` | string key | `options: { [value]: { label, tone, icon } }` |
| `boolean` | boolean | `trueLabel`, `falseLabel` |
| `image` | URL | `size`, `shape` (`square` / `rounded` / `circle`), `alt(row)` |
| `avatar` | uses row | `name(row)`, `image(row)`, `subtitle(row)` |
| `link` | string | `href(row)`, `external`, `label(row)` |
| `progress` | number | `max` |
| `tags` | string[] | `max`, `options` |
| `custom` | anything | `cell(row, value)` |
| `group` | combines parts | `fields`, `layout` (`row`/`stack`), `gap`, `items` |

Shared on every column: `key` (supports `"a.b.c"` paths), `header`, `accessor`, `sortable`,
`hideable`, `defaultHidden`, `align`, `width`, `className`, `exportable`, `emptyText`.

Badge tones: `neutral | success | warning | danger | info | purple`.

## Group column: many types in one cell

A `group` column holds several parts. Each part has its **own `type` and its own data**
(`key` path or `accessor`), and parts can be nested (a row containing a stack):

```tsx
{
  key: "product", header: "Product", type: "group", layout: "row", sortable: true,
  fields: [
    { type: "image", key: "product.image", size: 44 },
    { type: "group", layout: "stack", fields: [
      { type: "text",  key: "product.name", className: "font-medium" },
      { type: "text",  key: "caseNo",       className: "text-xs text-muted-foreground" },
      { type: "badge", key: "status", options: { open: { label: "Open", tone: "info" } } },
    ]},
  ],
}
```

- Every column type works as a part (`image`, `avatar`, `badge`, `currency`, `date`, `tags`, `custom`, ...).
- Empty parts are hidden automatically (`hideIfEmpty: false` to keep them).
- Style a part with `className`.
- Search, sorting and CSV export use the combined text of the parts. Pass `accessor` on the
  column to control the sort value (e.g. sort by amount).

## Actions

- **`rowActions`**: an array, or `(row) => RowAction[]` for a different menu per row.
  Each action supports `icon`, `variant: "destructive"`, `hidden(row)`, `disabled(row)`,
  `separatorBefore`, `shortcut`, `confirm` (dialog) and `children` (submenu).
- **`bulkActions`**: shown when rows are selected; receive `(rows, { clearSelection })`.
  `confirm` can be a function of the selected count.
- **`toolbarActions`**: any React node (e.g. an "Add" button).

## Server-side (large data)

```tsx
const [state, setState] = useState<DataTableState>({
  pagination: { pageIndex: 0, pageSize: 20 }, sorting: [], globalFilter: "", columnFilters: [],
})
const { data, isLoading } = useQuery(["cases", state], () => fetchCases(state))

<DataTable manual data={data.rows} rowCount={data.total} isLoading={isLoading}
  state={state} onStateChange={setState} columns={columns} />
```

Selection survives page changes in this mode (set `getRowId` if your id field isn't `id`).

## Arabic / RTL (the default)

The table is **Arabic + RTL out of the box**, no extra props needed:

- `dir="rtl"`, Arabic UI text (`arabicLabels`), Arabic plural forms ("سجل واحد"، "سجلان"، "٣ سجلات").
- Numbers, currency and dates use `locale="ar-EG"` and time zone `Africa/Cairo`
  (EGP shows as `٢٬٥٠٠٫٠٠ ج.م.`).
- Dropdowns, selects and dialogs open on the correct side (the direction is passed into the
  Radix portals), pagination arrows flip, the progress bar fills from the right.
- CSV export is UTF-8 with BOM, so Arabic opens correctly in Excel.

Options:

```tsx
// Latin digits (0123) but still Arabic text
<DataTable locale="ar-EG-u-nu-latn" labels={{ number: (n) => String(n) }} ... />

// English / LTR
import { englishLabels } from "@/components/data-table"
<DataTable dir="ltr" locale="en-US" labels={englishLabels} ... />
```

Latin text inside Arabic (phone numbers, codes like `CS-1000`) can jump around in RTL.
Wrap it in `<span dir="ltr">` (see `Ltr` in the example) or add `[direction:ltr]` to a group part.

Page setup (once, in `app/layout.tsx`): `<html lang="ar" dir="rtl">` and an Arabic font such as Cairo.

## Tips

- Wrap `columns` and `rowActions` in `useMemo` / define them outside the component if the
  parent re-renders often.
- Selected rows are exposed with `onSelectionChange(rows)`.
