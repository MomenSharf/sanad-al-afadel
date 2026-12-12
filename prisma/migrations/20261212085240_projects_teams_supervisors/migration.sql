/*
  Warnings:

  - You are about to drop the `supervisor_team` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `supervisorId` to the `team` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "supervisor_team" DROP CONSTRAINT "supervisor_team_supervisorId_fkey";

-- DropForeignKey
ALTER TABLE "supervisor_team" DROP CONSTRAINT "supervisor_team_teamId_fkey";

-- AlterTable
ALTER TABLE "team" ADD COLUMN     "supervisorId" TEXT NOT NULL;

-- DropTable
DROP TABLE "supervisor_team";

-- CreateTable
CREATE TABLE "project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_team" (
    "projectId" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "assignedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_team_pkey" PRIMARY KEY ("projectId","teamId")
);

-- CreateIndex
CREATE INDEX "project_isActive_idx" ON "project"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "project_name_key" ON "project"("name");

-- CreateIndex
CREATE INDEX "project_team_teamId_idx" ON "project_team"("teamId");

-- CreateIndex
CREATE INDEX "team_supervisorId_idx" ON "team"("supervisorId");

-- AddForeignKey
ALTER TABLE "team" ADD CONSTRAINT "team_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_team" ADD CONSTRAINT "project_team_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_team" ADD CONSTRAINT "project_team_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "team"("id") ON DELETE CASCADE ON UPDATE CASCADE;
