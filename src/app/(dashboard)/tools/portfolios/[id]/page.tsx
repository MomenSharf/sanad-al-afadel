import { SearchIcon, SearchX } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PortfolioSearch } from "@/components/portfolios/portfolio-search";
import { RecordCard } from "@/components/portfolios/record-card";
import { RecordsSkeleton } from "@/components/portfolios/records-skeleton";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";

const PAGE_SIZE = 12;
const MIN_QUERY = 3;

type Column = { key: string; label: string; searchable?: boolean };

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

  const columns = portfolio.columns as Column[];
  const searchColumns = columns.filter((c) => c.searchable !== false);
  const q = sp.q?.trim() ?? "";
  const by = searchColumns.some((c) => c.key === sp.by) ? sp.by! : "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const canSearch = q.length >= MIN_QUERY;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{portfolio.name}</h1>

      <PortfolioSearch
        key={`${by}-${q}`}
        action={`/tools/portfolios/${id}`}
        columns={searchColumns}
        defaultBy={by}
        defaultQuery={q}
      />

      {canSearch ? (
        // a new key shows the skeleton again for each search and page
        <Suspense key={`${by}-${q}-${page}`} fallback={<RecordsSkeleton />}>
          <Results id={id} columns={columns} q={q} by={by} page={page} />
        </Suspense>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <SearchIcon className="size-8 text-muted-foreground" />
          <p className="font-medium">ابدأ بالبحث عن العميل</p>
          <p className="text-sm text-muted-foreground">
            اكتب {MIN_QUERY.toLocaleString("ar-EG")} أحرف أو أرقام على الأقل.
          </p>
        </div>
      )}
    </div>
  );
}

type ResultsProps = {
  id: string;
  columns: Column[];
  q: string;
  by: string;
  page: number;
};

async function Results({ id, columns, q, by, page }: ResultsProps) {
  const where = {
    portfolioId: id,
    searchText: { contains: q, mode: "insensitive" as const },
    ...(by && {
      data: { path: [by], string_contains: q, mode: "insensitive" as const },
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

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-12 text-center">
        <SearchX className="size-8 text-muted-foreground" />
        <p className="font-medium">لا توجد نتائج</p>
        <p className="text-sm text-muted-foreground">
          تأكد من كتابة البيانات بشكل صحيح.
        </p>
      </div>
    );
  }

  const pages = Math.ceil(total / PAGE_SIZE);
  const pageHref = (p: number) =>
    `/tools/portfolios/${id}?${new URLSearchParams({ q, by, page: String(p) })}`;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        عدد النتائج: {total.toLocaleString("ar-EG")}
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {records.map((record) => (
          <RecordCard
            key={record.id}
            columns={columns}
            data={record.data as Record<string, string>}
          />
        ))}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between">
          {page > 1 ? (
            <Button asChild variant="outline">
              <Link href={pageHref(page - 1)}>السابق</Link>
            </Button>
          ) : (
            <span />
          )}
          <span className="text-sm">
            صفحة {page.toLocaleString("ar-EG")} من{" "}
            {pages.toLocaleString("ar-EG")}
          </span>
          {page < pages ? (
            <Button asChild variant="outline">
              <Link href={pageHref(page + 1)}>التالي</Link>
            </Button>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}