import { redirect } from "next/navigation";

import { DynamicBreadcrumb } from "@/components/header/dynamic-breadcrumb";
import { ThemeToggle } from "@/components/header/theme-toggle";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Role } from "@/generated/prisma/enums";
import { getSessionUser } from "@/lib/auth-lib/session";

interface DashboardLayoutProps {
  children: React.ReactNode;
}
export function toSafeRole(role: unknown): Role {
  return Object.values(Role).includes(role as Role)
    ? (role as Role)
    : Role.COLLECTOR;
}
export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const user = await getSessionUser();

  if (!user) redirect("/login");

const role = toSafeRole(user.role);

  return (
    <SidebarProvider>
      <AppSidebar role={role} />

      <SidebarInset className="min-w-0">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ms-1" />

          <DynamicBreadcrumb />

          <div className="ms-auto">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col gap-4 p-4">
          {children}
        </main>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
          <p>© 2026 الأفاضل · سند الأفاضل</p>
          <p className="rounded-full border px-2.5 py-0.5 uppercase tracking-wide">
            Internal use only
          </p>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
}
