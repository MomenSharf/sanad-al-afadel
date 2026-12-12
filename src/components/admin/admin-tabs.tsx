"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  LucideIcon,
  Network,
  PanelsTopLeft,
  Users,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type AdminTab = {
  title: string;
  url: string;
  icon: LucideIcon;
};

const adminTabs = [
  {
    title: "نظرة عامة",
    url: "/admin",
    icon: PanelsTopLeft,
  },
  {
    title: "المستخدمون",
    url: "/admin/users",
    icon: Users,
  },
  {
    title: "المشاريع",
    url: "/admin/projects",
    icon: BriefcaseBusiness,
  },
  {
    title: "الفرق",
    url: "/admin/teams",
    icon: Network,
  },
] satisfies AdminTab[];

export function AdminTabs() {
  const pathname = usePathname();

  return (
    <div className="flex px-2 border-b overflow-x-auto overflow-hidden">
      {adminTabs.map((tab) => {
        const isActive =
          tab.url === "/admin"
            ? pathname === "/admin"
            : pathname === tab.url || pathname.startsWith(`${tab.url}/`);
        const Icon = tab.icon;

        return (
          <Link
            key={tab.title}
            href={tab.url}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "rounded-none px-6 cursor-pointer font-semibold transition-colors m-0",
              "hover:text-primary hover:bg-primary/5",
              isActive &&
                "text-primary bg-primary/5 border-b-2 border-b-primary",
            )}
          >
            <Icon className="size-4" />
            {tab.title}
          </Link>
        );
      })}
    </div>
  );
}
