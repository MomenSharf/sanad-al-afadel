"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Eye, Pencil, Plus, UserCog, Users } from "lucide-react";

import {
  DataTable,
  type DataTableColumn,
  type FilterConfig,
  type RowAction,
} from "@/components/data-table";

import { Button } from "../ui/button";

type TeamItem = {
  id: string;
  name: string;
  supervisor: { id: string; name: string };
  _count: { members: number };
};

// Flattened so sorting / filtering / export work on plain keys.
type TeamRow = {
  id: string;
  name: string;
  supervisorId: string;
  supervisorName: string;
  membersCount: number;
};

const nf = new Intl.NumberFormat("ar-EG");

const columns: DataTableColumn<TeamRow>[] = [
  {
    key: "name",
    header: "الفريق",
    type: "custom",
    sortable: true,
    cell: (r) => (
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-md bg-muted">
          <Users className="size-4 text-muted-foreground" />
        </span>
        <span className="font-medium">{r.name}</span>
      </div>
    ),
  },
  {
    key: "supervisorName",
    header: "المشرف",
    type: "avatar",
    sortable: true,
    name: (r) => r.supervisorName,
  },
  {
    key: "membersCount",
    header: "عدد الأعضاء",
    type: "custom",
    sortable: true,
    align: "center",
    cell: (r) =>
      r.membersCount === 0 ? (
        <span className="text-muted-foreground">لا يوجد أعضاء</span>
      ) : (
        <span className="font-medium">{nf.format(r.membersCount)}</span>
      ),
  },
];

export function TeamsTable({ teams }: { teams: TeamItem[] }) {
  const router = useRouter();

  const data = React.useMemo<TeamRow[]>(
    () =>
      teams.map((t) => ({
        id: t.id,
        name: t.name,
        supervisorId: t.supervisor.id,
        supervisorName: t.supervisor.name,
        membersCount: t._count.members,
      })),
    [teams],
  );

  const filters = React.useMemo<FilterConfig[]>(() => {
    const supervisors = Array.from(
      new Set(teams.map((t) => t.supervisor.name)),
    );
    return supervisors.length > 1
      ? [
          {
            columnKey: "supervisorName",
            label: "المشرف",
            options: supervisors.map((n) => ({ label: n, value: n })),
          },
        ]
      : [];
  }, [teams]);

  const rowActions = (): RowAction<TeamRow>[] => [
    {
      id: "view",
      label: "عرض التفاصيل",
      icon: Eye,
      onClick: (r) => router.push(`/teams/${r.id}`),
    },
    {
      id: "edit",
      label: "تعديل",
      icon: Pencil,
      onClick: (r) => router.push(`/admin/teams/${r.id}/edit`),
    },
    {
      id: "members",
      label: "أعضاء الفريق",
      icon: Users,
      onClick: (r) => router.push(`/admin/users?teamId=${r.id}`),
    },
    {
      id: "supervisor",
      label: "عرض المشرف",
      icon: UserCog,
      separatorBefore: true,
      onClick: (r) => router.push(`/users/${r.supervisorId}`),
    },
    {
      id: "copy",
      label: "نسخ اسم الفريق",
      icon: Copy,
      onClick: (r) => navigator.clipboard.writeText(r.name),
    },
  ];

  return (
    <DataTable
      data={data}
      columns={columns}
      filters={filters}
      rowActions={rowActions}
      enableExport
      exportFileName="الفرق"
      searchPlaceholder="ابحث باسم الفريق أو المشرف..."
      onRowClick={(r) => router.push(`/teams/${r.id}`)}
      toolbarActions={
        <Button size="sm" className="h-8" asChild>
          <Link href="/admin/teams/new">
            <Plus className="size-4" />
            فريق جديد
          </Link>
        </Button>
      }
    />
  );
}
