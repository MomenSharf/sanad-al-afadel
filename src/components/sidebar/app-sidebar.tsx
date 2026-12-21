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

import { NavProjects } from "@/components/nav-projects";
import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Role } from "@/generated/prisma/enums";

import SidebarLogo from "./sidebar-logo";

// ─── Types ─────────────────────────────────────────────

type RoleBasedItem = {
  roles: Role[];
};

type SidebarItem = {
  title: string;
  url: string;
  icon?: LucideIcon;
} & RoleBasedItem;

// ─── Permissions ───────────────────────────────────────

const ALL_ROLES: Role[] = ["ADMIN", "MANAGER", "SUPERVISOR", "COLLECTOR"];

const MANAGEMENT_ROLES: Role[] = ["ADMIN", "SUPERVISOR", "MANAGER"];

const ADMIN_ONLY: Role[] = ["ADMIN"];

// ─── Sidebar Data ──────────────────────────────────────

const navMain = [
  {
    title: "الرئيسية",
    url: "/",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    title: "الإدارة",
    url: "/admin",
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
] satisfies SidebarItem[];

// ─── Role Filtering ────────────────────────────────────

export function filterByRole<T extends RoleBasedItem>(
  items: T[],
  role: Role,
): T[] {
  return items.filter((item) => {
    console.log(item.roles);

    item.roles.includes(role);
  });
}

export function getSidebarNavigation(role: Role) {
  return navMain.filter((section) => section.roles.includes(role));
}

// ─── Sidebar Component ─────────────────────────────────

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  role: Role;
};

export function AppSidebar({ role, ...props }: AppSidebarProps) {
  const navigation = getSidebarNavigation(role);
  console.log(navigation);

  return (
    <Sidebar side="right" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarLogo />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navigation} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

// ─── Solution Placeholder ──────────────────────────────

export const solutionsPlaceholderIcon = Puzzle;
