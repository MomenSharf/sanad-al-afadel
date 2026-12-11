
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

// ─── Types ─────────────────────────────────────────────

export type NavProject = {
  name: string;
  url: string;
  icon: React.ReactNode;
  actions?: {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    variant?: "default" | "destructive";
  }[];
};

type NavProjectsProps = {
  projects: NavProject[];
  label?: string;
};

// ─── Component ─────────────────────────────────────────

export function NavProjects({
  projects,
  label = "الحلول",
}: NavProjectsProps) {
  const pathname = usePathname();
  const { isMobile } = useSidebar();

  if (!projects.length) return null;

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>{label}</SidebarGroupLabel>

      <SidebarMenu>
        {projects.map((project) => {
          const isActive =
            pathname === project.url ||
            pathname.startsWith(`${project.url}/`);

          const hasActions = Boolean(project.actions?.length);

          return (
            <SidebarMenuItem key={project.url}>
              <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={project.name}
              >
                <Link href={project.url}>
                  {project.icon}
                  <span>{project.name}</span>
                </Link>
              </SidebarMenuButton>

              {hasActions && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuAction
                      showOnHover
                      className="aria-expanded:bg-muted"
                    >
                      <MoreHorizontal className="size-4" />
                      <span className="sr-only">خيارات {project.name}</span>
                    </SidebarMenuAction>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    className="min-w-40"
                    side={isMobile ? "bottom" : "left"}
                    align="start"
                  >
                    {project.actions?.map((action, index) => (
                      <React.Fragment key={action.label}>
                        {action.variant === "destructive" && index > 0 && (
                          <DropdownMenuSeparator />
                        )}

                        <DropdownMenuItem
                          variant={action.variant}
                          onClick={action.onClick}
                        >
                          {action.icon}
                          <span>{action.label}</span>
                        </DropdownMenuItem>
                      </React.Fragment>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
