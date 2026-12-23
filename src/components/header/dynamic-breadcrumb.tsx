"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";

// Map URL segments to Arabic labels
const SEGMENT_LABELS: Record<string, string> = {
  // Main
  dashboard: "لوحة التحكم",

  // Administration
  admin: "الإدارة",
  users: "المستخدمون",
  "new-user": "مستخدم جديد",
  projects: "المشاريع",
  "new-project": "مشروع جديد",
  teams: "الفرق",
  "new-team": "فريق جديد",
  roles: "الأدوار",

  // Operations
  cases: "الحالات",
  import: "استيراد",
  export: "تصدير",

  // System
  "audit-log": "سجل التدقيق",
  settings: "الإعدادات",

  suggestions: "الاقتراحات",
  "new-suggestion": "إضافة مقترح",

  tools: "الأدوات",
  solutions: "الحلول",

  // Actions
  new: "جديد",
  edit: "تعديل",

  portfolios: "محافظ العملاء"
};

// Segments that look like IDs (numbers, uuids, cuid) -> generic label
const isDynamicId = (s: string) =>
  /^\d+$/.test(s) ||
  /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(s) ||
  /^c[a-z0-9]{20,}$/i.test(s);

function getLabel(segment: string) {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  if (isDynamicId(segment)) return "التفاصيل";
  return decodeURIComponent(segment);
}

export function DynamicBreadcrumb() {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((segment, index) => ({
    label: getLabel(segment),
    href: "/" + segments.slice(0, index + 1).join("/"),
  }));

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">الرئيسية</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        {crumbs
          // "dashboard" is already covered by the home crumb
          .filter((c) => c.href !== "/dashboard")
          .map((crumb, index, arr) => {
            const isLast = index === arr.length - 1;
            return (
              <React.Fragment key={crumb.href}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            );
          })}

        {/* On /dashboard itself, show it as the current page */}
        {pathname === "/dashboard" && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{SEGMENT_LABELS.dashboard}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
