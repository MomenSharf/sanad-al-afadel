-- CreateTable
CREATE TABLE "portfolio" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "fileName" TEXT NOT NULL,
    "columns" JSONB NOT NULL,
    "rowsCount" INTEGER NOT NULL DEFAULT 0,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "portfolio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_record" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "rowNumber" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "searchText" TEXT NOT NULL,

    CONSTRAINT "portfolio_record_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_name_key" ON "portfolio"("name");

-- CreateIndex
CREATE INDEX "portfolio_createdAt_idx" ON "portfolio"("createdAt");

-- CreateIndex
CREATE INDEX "portfolio_record_searchText_idx" ON "portfolio_record" USING GIN ("searchText" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_record_portfolioId_rowNumber_key" ON "portfolio_record"("portfolioId", "rowNumber");

-- AddForeignKey
ALTER TABLE "portfolio" ADD CONSTRAINT "portfolio_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_record" ADD CONSTRAINT "portfolio_record_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "portfolio"("id") ON DELETE CASCADE ON UPDATE CASCADE;
