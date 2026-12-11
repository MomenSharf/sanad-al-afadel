# PROJECT_NOTES — Sanad Al-afadel (sanad-al-afadel)

## Purpose
Internal Arabic/RTL app beside the company CRM (we cannot change the CRM and are NOT building a CRM).
Foundation only: auth, roles, teams, audit log, layout, Excel/CSV import/export.
Future "solutions" are self-contained feature folders with their own tables and role access.

## Stack (exact, from package.json, 2026-12-11)
Runtime: Node v24.16.0 · bun 1.3.14 (packageManager)
- next 16.5.1 · react / react-dom 19.3.1 · typescript ^5
- tailwindcss 4.3.3 + @tailwindcss/turbopack 4.3.3 (CSS loader in next.config.ts; NO postcss.config.mjs)
- shadcn ^4.24.1, style radix-nova, rtl: true, iconLibrary lucide (components.json)
- radix-ui ^1.8.4 · class-variance-authority ^0.7.1 · tw-animate-css ^1.4.0
- cn ^0.5.2 (shadcn's new cn package; src/lib/utils.ts = `export { cn } from "cn"`)
- react-hook-form ^7.93.0 · @hookform/resolvers ^7.0.13 · zod ^4.6.7
- zustand ^5.1.0 · sonner ^2.0.8 · next-themes ^0.4.6
- lucide-react ^1.89.0 · @tabler/icons-react ^3.57.0
- Dev: prettier ^3.10.2 · @ianvs/prettier-plugin-sort-imports ^4.7.1 · eslint ^10 · eslint-config-next 16.5.1
- Not installed yet: prisma, @prisma/client, @prisma/adapter-pg, pg, next-auth / auth library, Excel library

## Decisions (and why)
- Component base: Radix UI (not Base UI, which is shadcn's new default). Code uses asChild
- Style: Nova (compact, suited to dashboards)
- RTL from day one, logical Tailwind classes only (ms-, me-, ps-, pe-, text-start)
- Sidebar: use a ready-made shadcn sidebar block (ui.shadcn.com/blocks/sidebar), added with
  `bunx --bun shadcn@latest add sidebar-NN`. Block not chosen yet: sidebar-01 (simple, grouped
  sections) or sidebar-07 (collapses to icons, better for tablets/phones). RTL: <Sidebar dir="rtl" side="right">
  (verify against shadcn RTL guide for Next). Menu items filtered per role from the central permissions map
- Roles: Admin, Supervisor (مشرف), Collector, Manager (read-only); enum on user + central permissions
  map in code (role -> pages/actions, with scope: own / team / all). Not an editable roles table
- Users deactivated, never deleted; audit log append-only
- Dates stored in UTC, shown in Africa/Cairo via Intl (Egypt has DST, so no fixed offset)
- Prisma 7 notes: prisma.config.ts holds datasource URL + seed command; driver adapter required;
  set an explicit pg connection timeout; Bun loads .env automatically
- Next 16 notes: async params/searchParams/cookies/header