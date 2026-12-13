/*
  Warnings:

  - The values [admin,supervisor,collector,manager] on the enum `role` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `isActive` on the `user` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "role_new" AS ENUM ('ADMIN', 'SUPERVISOR', 'COLLECTOR', 'MANAGER');
ALTER TABLE "public"."user" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "user" ALTER COLUMN "role" TYPE "role_new" USING ("role"::text::"role_new");
ALTER TYPE "role" RENAME TO "role_old";
ALTER TYPE "role_new" RENAME TO "role";
DROP TYPE "public"."role_old";
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'COLLECTOR';
COMMIT;

-- DropIndex
DROP INDEX "user_role_isActive_idx";

-- AlterTable
ALTER TABLE "user" DROP COLUMN "isActive",
ADD COLUMN     "banExpires" TIMESTAMPTZ(3),
ADD COLUMN     "banReason" TEXT,
ADD COLUMN     "banned" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "role" SET DEFAULT 'COLLECTOR';

-- CreateIndex
CREATE INDEX "user_role_banned_idx" ON "user"("role", "banned");
