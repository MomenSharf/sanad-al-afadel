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
import { getSessionUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  //   const user = await getSessionUser();

  // if (!user) redirect("/login");

  // if (user.banned) redirect("/account-disabled");

  // if (user.mustChangePassword) redirect("/change-password");

  return (
    <SidebarProvider>
      <AppSidebar role="admin" />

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
      </SidebarInset>
    </SidebarProvider>
  );
}
