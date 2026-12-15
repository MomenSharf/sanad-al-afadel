/*
  Warnings:

  - You are about to drop the column `isActive` on the `user` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "user_role_isActive_idx";

-- AlterTable
ALTER TABLE "user" DROP COLUMN "isActive",
ADD COLUMN     "banExpires" TIMESTAMPTZ(3),
ADD COLUMN     "banReason" TEXT,
ADD COLUMN     "banned" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "user_role_banned_idx" ON "user"("role", "banned");
