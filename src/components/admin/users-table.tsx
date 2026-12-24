"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Copy, Eye, Mail, Pencil, Phone, Plus, ShieldOff, UserPlus } from "lucide-react"

import type { getUsers } from "@/actions/get-actions"
import {
  DataTable,
  type DataTableColumn,
  type FilterConfig,
  type RowAction,
} from "@/components/data-table"
import { Button } from "../ui/button"
import Link from "next/link"

type UserItem = Awaited<ReturnType<typeof getUsers>>["items"][number]

// `status` is derived from `banned` so it can be shown as a badge and filtered.
type UserRow = UserItem & { status: "active" | "banned" }

// Latin text / numbers inside Arabic: keep left-to-right.
const Ltr = ({ children }: { children: React.ReactNode }) => (
  <span dir="ltr" className="inline-block">
    {children}
  </span>
)

const roleOptions = {
  ADMIN: { label: "مدير النظام", tone: "danger" },
  MANAGER: { label: "مدير", tone: "purple" },
  SUPERVISOR: { label: "مشرف", tone: "info" },
  COLLECTOR: { label: "محصّل", tone: "neutral" },
} as const

const statusOptions = {
  active: { label: "نشط", tone: "success", icon: CheckCircle2 },
  banned: { label: "موقوف", tone: "danger", icon: ShieldOff },
} as const

const columns: DataTableColumn<UserRow>[] = [
  {
    key: "name",
    header: "المستخدم",
    type: "avatar",
    sortable: true,
    name: (r) => r.name,
    subtitle: (r) => <Ltr>{r.email}</Ltr>,
  },
  {
    key: "employeeCode",
    header: "كود الموظف",
    type: "custom",
    sortable: true,
    cell: (r) => (r.employeeCode ? <Ltr>{r.employeeCode}</Ltr> : "—"),
  },
  {
    key: "role",
    header: "الدور",
    type: "badge",
    sortable: true,
    options: roleOptions,
  },
  {
    key: "team.name",
    header: "الفريق",
    type: "custom",
    sortable: true,
    accessor: (r) => r.team?.name ?? "",
    cell: (r) => r.team?.name ?? "—",
  },
  {
    key: "jobTitle",
    header: "المسمى الوظيفي",
    type: "custom",
    sortable: true,
    cell: (r) => r.jobTitle ?? "—",
  },
  {
    key: "phone",
    header: "الهاتف",
    type: "custom",
    cell: (r) => (r.phone ? <Ltr>{r.phone}</Ltr> : "—"),
  },
  {
    key: "status",
    header: "الحالة",
    type: "badge",
    sortable: true,
    options: statusOptions,
  },
]

export function UsersTable({ users }: { users: UserItem[] }) {
  const router = useRouter()

  const data = React.useMemo<UserRow[]>(
    () => users.map((u) => ({ ...u, status: u.banned ? "banned" : "active" })),
    [users],
  )

  const filters = React.useMemo<FilterConfig[]>(() => {
    const teamNames = Array.from(
      new Set(users.map((u) => u.team?.name).filter((n): n is string => !!n)),
    )

    return [
      {
        columnKey: "role",
        label: "الدور",
        options: Object.entries(roleOptions).map(([value, o]) => ({
          value,
          label: o.label,
        })),
      },
      {
        columnKey: "status",
        label: "الحالة",
        options: Object.entries(statusOptions).map(([value, o]) => ({
          value,
          label: o.label,
        })),
      },
      ...(teamNames.length
        ? [
            {
              columnKey: "team.name",
              label: "الفريق",
              options: teamNames.map((n) => ({ label: n, value: n })),
            },
          ]
        : []),
    ]
  }, [users])

  const rowActions = (row: UserRow): RowAction<UserRow>[] => [
    {
      id: "view",
      label: "عرض التفاصيل",
      icon: Eye,
      onClick: (r) => router.push(`/users/${r.id}`),
    },
    {
      id: "edit",
      label: "تعديل",
      icon: Pencil,
      onClick: (r) => router.push(`/users/${r.id}/edit`),
    },
    {
      id: "copy-email",
      label: "نسخ البريد الإلكتروني",
      icon: Mail,
      separatorBefore: true,
      onClick: (r) => navigator.clipboard.writeText(r.email),
    },
    {
      id: "copy-code",
      label: "نسخ كود الموظف",
      icon: Copy,
      hidden: () => !row.employeeCode,
      onClick: (r) => navigator.clipboard.writeText(r.employeeCode ?? ""),
    },
    {
      id: "call",
      label: "اتصال",
      icon: Phone,
      hidden: () => !row.phone,
      onClick: (r) => {
        window.location.href = `tel:${r.phone}`
      },
    },
  ]

  return (
    <DataTable
      data={data}
      columns={columns}
      filters={filters}
      rowActions={rowActions}
      enableExport
      exportFileName="المستخدمون"
      searchPlaceholder="ابحث بالاسم أو البريد أو كود الموظف..."
      onRowClick={(r) => router.push(`/admin/users/${r.id}`)}
toolbarActions={
  <Button size="sm" className="h-8" asChild>
    <Link href="/admin/users/new">
      <Plus className="size-4" />
      مستخدم جديد
    </Link>
  </Button>
}
    />
  )
}