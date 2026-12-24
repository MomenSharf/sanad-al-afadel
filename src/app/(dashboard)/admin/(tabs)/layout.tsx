import {
  LayoutDashboard,
  LucideIcon,
  ShieldCheck,
  Users,
  UsersRound,
} from "lucide-react";

import { AdminTabs } from "@/components/admin/admin-tabs";
import { PageHeader } from "@/components/shared/page-header";

type AdminLayoutProps = {
  children: React.ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="الإدارة"
        description="إدارة المستخدمين والفرق ومتابعة تنظيم العمل داخل النظام."
        icon={ShieldCheck}
      />
      <AdminTabs />
      <div className="mx-2 md:mx-5">{children}</div>
    </div>
  );
}
