
import {
  Settings,
  UserRound,
  ShieldCheck,
  Bell,
  Palette,
  Database,
  Users,
  FolderKanban,
  ChevronLeft,
} from "lucide-react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";

const settingGroups = [
  {
    title: "الحساب الشخصي",
    description: "إدارة بيانات حسابك وتفضيلاتك الشخصية.",
    settings: [
      {
        title: "الملف الشخصي",
        description: "تعديل الاسم والصورة والبيانات الشخصية.",
        icon: UserRound,
        href: "/settings/profile",
      },
      {
        title: "الإشعارات",
        description: "إدارة تفضيلات التنبيهات والإشعارات.",
        icon: Bell,
        href: "/settings/notifications",
      },
      {
        title: "المظهر",
        description: "تخصيص المظهر والألوان وطريقة العرض.",
        icon: Palette,
        href: "/settings/appearance",
      },
    ],
  },
  {
    title: "إعدادات النظام",
    description: "إدارة إعدادات النظام والتحكم في مكوناته.",
    settings: [
      {
        title: "المستخدمون والصلاحيات",
        description: "إدارة الأدوار والصلاحيات والوصول.",
        icon: ShieldCheck,
        href: "/admin/roles",
      },
      {
        title: "الفرق",
        description: "إعدادات فرق العمل والمشرفين.",
        icon: Users,
        href: "/admin/teams",
      },
      {
        title: "المشاريع",
        description: "إدارة إعدادات المشاريع والفرق المرتبطة بها.",
        icon: FolderKanban,
        href: "/admin/projects",
      },
      {
        title: "البيانات والنظام",
        description: "إعدادات البيانات والنسخ الاحتياطي.",
        icon: Database,
        href: "/admin/settings/data",
      },
    ],
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="الإعدادات"
        description="إدارة إعدادات حسابك وتخصيص النظام والتحكم في تفضيلات الاستخدام."
        icon={Settings}
      />

      {settingGroups.map((group) => (
        <section key={group.title} className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-semibold">{group.title}</h2>
            <p className="text-sm text-muted-foreground">
              {group.description}
            </p>
          </div>

          <div className="divide-y rounded-xl border">
            {group.settings.map((setting) => (
              <Link
                key={setting.title}
                href={setting.href}
                className="group flex items-center gap-4 p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <setting.icon className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-sm font-medium">{setting.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {setting.description}
                  </p>
                </div>

                <ChevronLeft className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
