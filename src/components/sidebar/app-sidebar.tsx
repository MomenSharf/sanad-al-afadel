"use client";

import * as React from "react";
import {
  FileSpreadsheet,
  LayoutDashboard,
  Lightbulb,
  LucideIcon,
  MessageSquarePlus,
  Puzzle,
  Settings2,
  Shield,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/sidebar/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

import SidebarLogo from "./sidebar-logo";

// ─── Types ─────────────────────────────────────────────

export type AppRole = "admin" | "manager" | "supervisor" | "collector";

type RoleBasedItem = {
  roles: AppRole[];
};

type SidebarItem = {
  title: string;
  url: string;
  icon?: LucideIcon;
} & RoleBasedItem;

// ─── Permissions ───────────────────────────────────────

const ALL_ROLES: AppRole[] = ["admin", "manager", "supervisor", "collector"];

const MANAGEMENT_ROLES: AppRole[] = ["admin", "supervisor"];

const ADMIN_ONLY: AppRole[] = ["admin"];

const DATA_MANAGEMENT_ROLES: AppRole[] = ["admin", "supervisor", "manager"];

// ─── Sidebar Data ──────────────────────────────────────

const user = {
  name: "أحمد",
  email: "m@example.com",
  avatar: "/avatars/shadcn.jpg",
};

const navMain = [
  {
    title: "الرئيسية",
    url: "/dashboard",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    title: "الإدارة",
    url: "/admin/users",
    icon: Shield,
    roles: MANAGEMENT_ROLES,
  },
  {
    title: "الأدوات",
    url: "/tools",
    icon: Wrench,
    roles: ALL_ROLES,
  },
  {
    title: "الحلول",
    url: "/solutions",
    icon: Lightbulb,
    roles: ALL_ROLES,
  },
  {
    title: "الاقتراحات",
    url: "/suggestions",
    icon: MessageSquarePlus,
    roles: ALL_ROLES,
  },
  {
    title: "الإعدادات",
    url: "/settings",
    icon: Settings2,
    roles: ALL_ROLES,
  },
] satisfies SidebarItem[];

// ─── Role Filtering ────────────────────────────────────

export function filterByRole<T extends RoleBasedItem>(
  items: T[],
  role: AppRole,
): T[] {
  return items.filter((item) => item.roles.includes(role));
}

export function getSidebarNavigation(role: AppRole) {
  return navMain.filter((section) => section.roles.includes(role));
}

// ─── Sidebar Component ─────────────────────────────────

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  role: AppRole;
};

export function AppSidebar({ role, ...props }: AppSidebarProps) {
  const navigation = getSidebarNavigation(role);

  return (
    <Sidebar side="right" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarLogo />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navigation} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

// ─── Solution Placeholder ──────────────────────────────

export const solutionsPlaceholderIcon = Puzzle;
