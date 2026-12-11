# PROJECT_NOTES

## Purpose
Internal Arabic/RTL app beside the company CRM (read-only relationship; we cannot change the CRM).
Foundation only: auth, roles, teams, audit log, layout, Excel/CSV import/export.
Future "solutions" are self-contained feature folders.

## Stack (exact versions: fill from package.json after install)
Next.js 16 (App Router, proxy.ts, async params) · React · TypeScript · Tailwind v4 (CSS-first)
shadcn/ui (--rtl, unified radix-ui) · Prisma 7 + @prisma/adapter-pg (prisma.config.ts) + PostgreSQL
next-auth v5 beta (TBD) · zod 4 · react-hook-form · zustand · sonner · next-themes · bun

## Decisions
- RTL from day one, logical Tailwind classes only (ms-, me-, ps-, pe-, text-start)
- Roles: Admin, Supervisor, Collector, Manager (read-only); central permissions map with scope
- Users deactivated, never deleted; audit log append-only
- Dates stored UTC, shown in Africa/Cairo via Intl

## Done
- (nothing yet)

## Next
- Step 1: project setup. Then DB schema after login decision.

## Open questions
- Login method (password vs Microsoft) · auth library · teams cardinality · digit style
- Excel library final choice (ExcelJS + limits vs CSV-only import)

## Conventions
- Feature folders: src/features/<name>/{pages,actions,schema,components}
- Every server action and data query checks permissions server-side