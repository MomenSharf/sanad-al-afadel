"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Eye, FolderKanban, Pencil, Plus } from "lucide-react";

import {
  DataTable,
  type DataTableColumn,
  type RowAction,
} from "@/components/data-table";

import { Button } from "../ui/button";

type ProjectItem = {
  id: string;
  name: string;
  teams: { team: { id: string; name: string } }[];
};

// Flattened so sorting / search / export work on plain keys.
type ProjectRow = {
  id: string;
  name: string;
  teamNames: string[];
  teamsCount: number;
};

const nf = new Intl.NumberFormat("ar-EG");

const columns: DataTableColumn<ProjectRow>[] = [
  {
    key: "name",
    header: "المشروع",
    type: "custom",
    sortable: true,
    cell: (r) => (
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-md bg-muted">
          <FolderKanban className="size-4 text-muted-foreground" />
        </span>
        <span className="font-medium">{r.name}</span>
      </div>
    ),
  },
  {
    key: "teamNames",
    header: "الفرق",
    type: "tags",
    max: 3,
  },
  {
    key: "teamsCount",
    header: "عدد الفرق",
    type: "custom",
    sortable: true,
    align: "center",
    cell: (r) =>
      r.teamsCount === 0 ? (
        <span className="text-muted-foreground">غير مسند</span>
      ) : (
        <span className="font-medium">{nf.format(r.teamsCount)}</span>
      ),
  },
];

export function ProjectsTable({ projects }: { projects: ProjectItem[] }) {
  const router = useRouter();

  const data = React.useMemo<ProjectRow[]>(
    () =>
      projects.map((p) => ({
        id: p.id,
        name: p.name,
        teamNames: p.teams.map((t) => t.team.name),
        teamsCount: p.teams.length,
      })),
    [projects],
  );

  const rowActions = (): RowAction<ProjectRow>[] => [
    {
      id: "view",
      label: "عرض التفاصيل",
      icon: Eye,
      onClick: (r) => router.push(`/admin/projects/${r.id}`),
    },
    {
      id: "edit",
      label: "تعديل",
      icon: Pencil,
      onClick: (r) => router.push(`/admin/projects/${r.id}/edit`),
    },
    {
      id: "copy",
      label: "نسخ اسم المشروع",
      icon: Copy,
      separatorBefore: true,
      onClick: (r) => navigator.clipboard.writeText(r.name),
    },
  ];

  return (
    <DataTable
      data={data}
      columns={columns}
      rowActions={rowActions}
      enableExport
      exportFileName="المشاريع"
      searchPlaceholder="ابحث باسم المشروع..."
      onRowClick={(r) => router.push(`/admin/projects/${r.id}`)}
      toolbarActions={
        <Button size="sm" className="h-8" asChild>
          <Link href="/admin/projects/new">
            <Plus className="size-4" />
            مشروع جديد
          </Link>
        </Button>
      }
    />
  );
}
