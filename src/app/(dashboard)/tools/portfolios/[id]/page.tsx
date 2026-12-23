import Link from "next/link";
import { notFound } from "next/navigation";

import { PortfolioSearch } from "@/components/portfolios/portfolio-search";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSessionUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";

const PAGE_SIZE = 50;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; by?: string; page?: string }>;
};

export default async function PortfolioPage({ params, searchParams }: Props) {
  if (!(await getSessionUser())) notFound();

  const { id } = await params;
  const sp = await searchParams;

  const portfolio = await prisma.portfolio.findUnique({ where: { id } });
  if (!portfolio) notFound();

  const columns = portfolio.columns as {
    key: string;
    label: string;
    searchable?: boolean;
  }[];
  const searchColumns = columns.filter((c) => c.searchable !== false);
  const q = sp.q?.trim() ?? "";
  const by = searchColumns.some((c) => c.key === sp.by) ? sp.by! : "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);

  const where = {
    portfolioId: id,
    ...(q && {
      // uses the search index first, then narrows to one column
      searchText: { contains: q, mode: "insensitive" as const },
      ...(by && {
        data: { path: [by], string_contains: q, mode: "insensitive" as const },
      }),
    }),
  };

  const [records, total] = await Promise.all([
    prisma.portfolioRecord.findMany({
      where,
      orderBy: { rowNumber: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.portfolioRecord.count({ where }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const base = `/tools/portfolios/${id}`;
  const pageHref = (p: number) =>
    `${base}?${new URLSearchParams({ q, by, page: String(p) })}`;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{portfolio.name}</h1>

      <PortfolioSearch
        key={`${by}-${q}`}
        action={base}
        columns={columns}
        defaultBy={by}
        defaultQuery={q}
      />

      <p className="text-sm">عدد النتائج: {total.toLocaleString("ar-EG")}</p>

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.key} className="text-start">
                  {c.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => {
              const data = record.data as Record<string, string>;

              return (
                <TableRow key={record.id}>
                  {columns.map((c) => (
                    <TableCell key={c.key}>{data[c.key] || "—"}</TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        {page > 1 ? (
          <Button asChild variant="outline">
            <Link href={pageHref(page - 1)}>السابق</Link>
          </Button>
        ) : (
          <span />
        )}
        <span className="text-sm">
          صفحة {page} من {pages}
        </span>
        {page < pages ? (
          <Button asChild variant="outline">
            <Link href={pageHref(page + 1)}>التالي</Link>
          </Button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
