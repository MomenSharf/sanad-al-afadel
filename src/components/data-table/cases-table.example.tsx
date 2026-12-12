"use client"

/**
 * مثال كامل (عربي / RTL): كل أنواع الأعمدة، قائمة إجراءات لكل صف،
 * إجراءات جماعية، فلاتر، بحث، ترتيب وتصدير.
 * انسخ الملف، غيّر `CaseRow` والبيانات، واحتفظ بالإعدادات.
 *
 * Full Arabic example. Copy it, swap `CaseRow` + the data, keep the config.
 */

import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Handshake,
  Plus,
  Trash2,
  UserPlus,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DataTable,
  type BulkAction,
  type DataTableColumn,
  type FilterConfig,
  type RowAction,
} from "@/components/data-table"

type CaseStatus = "open" | "promised" | "resolved" | "escalated"
type Priority = "low" | "medium" | "high"

interface CaseRow {
  id: string
  caseNo: string
  customer: { name: string; phone: string; photo?: string }
  product: { name: string; image: string }
  status: CaseStatus
  priority: Priority
  amount: number
  dueDate: string
  progress: number
  tags: string[]
  isVerified: boolean
  invoiceUrl: string
}

const names = ["أحمد حسن", "منى إبراهيم", "عمر خالد", "سارة عادل", "يوسف نبيل"]
const products = ["ثلاجة", "غسالة", "تلفزيون", "مكيف", "هاتف محمول", "لاب توب"]
const statuses: CaseStatus[] = ["open", "promised", "resolved", "escalated"]
const priorities: Priority[] = ["low", "medium", "high"]
const tagSets = [["مميز", "متأخر"], ["جديد"], ["قانوني", "متابعة", "مراجعة"], []]

const initialData: CaseRow[] = Array.from({ length: 43 }, (_, i) => ({
  id: `case-${i + 1}`,
  caseNo: `CS-${1000 + i}`,
  customer: {
    name: names[i % names.length],
    phone: `+20 100 000 ${1000 + i}`,
    photo: i % 3 === 0 ? undefined : `https://i.pravatar.cc/80?img=${(i % 60) + 1}`,
  },
  product: {
    name: products[i % products.length],
    image: `https://picsum.photos/seed/sanad${i}/80`,
  },
  status: statuses[i % statuses.length],
  priority: priorities[i % priorities.length],
  amount: 1500 + ((i * 937) % 18000),
  dueDate: new Date(Date.now() + (i - 15) * 86_400_000).toISOString(),
  progress: (i * 13) % 101,
  tags: tagSets[i % tagSets.length],
  isVerified: i % 2 === 0,
  invoiceUrl: `/invoices/${1000 + i}`,
}))

// Latin text / numbers inside Arabic: keep them left-to-right so they don't flip.
const Ltr = ({ children }: { children: React.ReactNode }) => (
  <span dir="ltr" className="inline-block">
    {children}
  </span>
)

const priorityOptions = {
  low: { label: "منخفضة", tone: "neutral" },
  medium: { label: "متوسطة", tone: "warning" },
  high: { label: "عالية", tone: "danger" },
} as const

const columns: DataTableColumn<CaseRow>[] = [
  {
    // عمود واحد بعدة أجزاء — كل جزء له نوعه وبياناته.
    // ONE column, several parts — each part has its own type and its own data.
    key: "product",
    header: "المنتج",
    type: "group",
    layout: "row",
    sortable: true,
    fields: [
      { type: "image", key: "product.image", size: 44, alt: (r) => r.product.name },
      {
        type: "group",
        layout: "stack",
        fields: [
          { type: "text", key: "product.name", className: "font-medium" },
          {
            type: "text",
            key: "caseNo",
            className: "text-xs text-muted-foreground [direction:ltr]",
          },
          { type: "badge", key: "priority", options: priorityOptions },
        ],
      },
    ],
  },
  {
    key: "caseNo",
    header: "رقم الحالة",
    sortable: true,
    type: "custom",
    cell: (r) => <Ltr>{r.caseNo}</Ltr>,
  },
  {
    key: "customer.name",
    header: "العميل",
    type: "avatar",
    sortable: true,
    name: (r) => r.customer.name,
    image: (r) => r.customer.photo,
    subtitle: (r) => <Ltr>{r.customer.phone}</Ltr>,
  },
  {
    key: "status",
    header: "الحالة",
    type: "badge",
    sortable: true,
    options: {
      open: { label: "مفتوحة", tone: "info", icon: Clock },
      promised: { label: "وعد بالسداد", tone: "purple", icon: Handshake },
      resolved: { label: "تمت التسوية", tone: "success", icon: CheckCircle2 },
      escalated: { label: "مُصعّدة", tone: "danger", icon: AlertTriangle },
    },
  },
  { key: "priority", header: "الأولوية", type: "badge", options: priorityOptions },
  { key: "amount", header: "المبلغ", type: "currency", currency: "EGP", sortable: true },
  { key: "dueDate", header: "تاريخ الاستحقاق", type: "date", sortable: true },
  { key: "progress", header: "نسبة التحصيل", type: "progress" },
  { key: "tags", header: "الوسوم", type: "tags", max: 2 },
  {
    key: "isVerified",
    header: "موثّق",
    type: "boolean",
    align: "center",
  },
  {
    key: "invoiceUrl",
    header: "الفاتورة",
    type: "link",
    href: (r) => r.invoiceUrl,
    label: () => "فتح",
    defaultHidden: true,
  },
  {
    key: "daysLeft",
    header: "الأيام المتبقية",
    type: "custom",
    defaultHidden: true,
    sortable: true,
    accessor: (r) => Math.ceil((new Date(r.dueDate).getTime() - Date.now()) / 86_400_000),
    cell: (_r, days) => (
      <span className={Number(days) < 0 ? "font-medium text-red-600" : ""}>
        {new Intl.NumberFormat("ar-EG").format(Number(days))}
      </span>
    ),
  },
]

const filters: FilterConfig[] = [
  {
    columnKey: "status",
    label: "الحالة",
    options: [
      { label: "مفتوحة", value: "open" },
      { label: "وعد بالسداد", value: "promised" },
      { label: "تمت التسوية", value: "resolved" },
      { label: "مُصعّدة", value: "escalated" },
    ],
  },
  {
    columnKey: "priority",
    label: "الأولوية",
    options: [
      { label: "منخفضة", value: "low" },
      { label: "متوسطة", value: "medium" },
      { label: "عالية", value: "high" },
    ],
  },
]

export function CasesTableExample() {
  const [data, setData] = React.useState(initialData)

  const remove = (ids: string[]) => setData((d) => d.filter((r) => !ids.includes(r.id)))
  const setStatus = (ids: string[], status: CaseStatus) =>
    setData((d) => d.map((r) => (ids.includes(r.id) ? { ...r, status } : r)))

  // دالة = قائمة مختلفة لكل صف حسب بياناته.
  // A function = a different menu per row, built from that row's data.
  const rowActions = (row: CaseRow): RowAction<CaseRow>[] => [
    { id: "view", label: "عرض التفاصيل", icon: Eye, onClick: (r) => console.log("open", r.id) },
    {
      id: "copy",
      label: "نسخ رقم الحالة",
      icon: Copy,
      onClick: (r) => navigator.clipboard.writeText(r.caseNo),
    },
    {
      id: "assign",
      label: "إسناد إلى",
      icon: UserPlus,
      children: names.map((n) => ({
        id: `assign-${n}`,
        label: n,
        onClick: () => console.log(`assign ${row.caseNo} to ${n}`),
      })),
    },
    {
      id: "resolve",
      label: "تحديد كمُسوّاة",
      icon: CheckCircle2,
      hidden: (r) => r.status === "resolved",
      onClick: (r) => setStatus([r.id], "resolved"),
    },
    {
      id: "escalate",
      label: "تصعيد",
      icon: AlertTriangle,
      hidden: (r) => r.status === "escalated" || r.status === "resolved",
      onClick: (r) => setStatus([r.id], "escalated"),
    },
    {
      id: "delete",
      label: "حذف",
      icon: Trash2,
      variant: "destructive",
      separatorBefore: true,
      confirm: {
        title: `حذف الحالة ${row.caseNo}؟`,
        description: "لا يمكن التراجع عن هذا الإجراء.",
        confirmLabel: "حذف",
      },
      onClick: (r) => remove([r.id]),
    },
  ]

  const bulkActions: BulkAction<CaseRow>[] = [
    {
      id: "resolve",
      label: "تحديد كمُسوّاة",
      icon: CheckCircle2,
      onClick: (rows, { clearSelection }) => {
        setStatus(rows.map((r) => r.id), "resolved")
        clearSelection()
      },
    },
    {
      id: "delete",
      label: "حذف",
      icon: Trash2,
      variant: "destructive",
      confirm: (n) => ({
        title: `حذف ${new Intl.NumberFormat("ar-EG").format(n)} من الحالات؟`,
        description: "لا يمكن التراجع عن هذا الإجراء.",
        confirmLabel: "حذف",
      }),
      onClick: (rows, { clearSelection }) => {
        remove(rows.map((r) => r.id))
        clearSelection()
      },
    },
  ]

  return (
    <DataTable
      data={data}
      columns={columns}
      filters={filters}
      rowActions={rowActions}
      bulkActions={bulkActions}
      enableSelection
      enableExport
      exportFileName="الحالات"
      searchPlaceholder="ابحث في الحالات..."
      onRowClick={(r) => console.log("row click", r.id)}
      toolbarActions={
        <Button size="sm" className="h-8">
          <Plus className="size-4" />
          حالة جديدة
        </Button>
      }
    />
  )
}
