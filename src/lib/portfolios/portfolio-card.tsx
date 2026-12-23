import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { PortfolioActions } from "./portfolio-actions";

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeZone: "Africa/Cairo",
});

type Props = {
  portfolio: {
    id: string;
    name: string;
    description: string | null;
    rowsCount: number;
    createdAt: Date;
  };
  isAdmin: boolean;
};

export function PortfolioCard({ portfolio, isAdmin }: Props) {
  return (
    <Card className="relative h-full transition-colors hover:bg-muted/40">
      <CardContent className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold">
            {/* the ::after layer makes the whole card clickable */}
            <Link
              href={`/tools/portfolios/${portfolio.id}`}
              className="after:absolute after:inset-0"
            >
              {portfolio.name}
            </Link>
          </h3>

          {isAdmin && (
            <div className="relative z-10">
              <PortfolioActions portfolio={portfolio} />
            </div>
          )}
        </div>

        {portfolio.description && (
          <p className="text-sm leading-6 text-muted-foreground">
            {portfolio.description}
          </p>
        )}

        <div className="flex justify-between text-sm text-muted-foreground">
          <span>عدد السجلات: {portfolio.rowsCount.toLocaleString("ar-EG")}</span>
          <span>{dateFormatter.format(portfolio.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}