  import { FolderPlus } from "lucide-react";
  import { notFound } from "next/navigation";

  import { CreatePortfolioForm } from "@/components/portfolios/create-portfolio-form";
  import { PageHeader } from "@/components/shared/page-header";
  import { Role } from "@/generated/prisma/enums";
  import { getSessionUser } from "@/lib/auth-lib/session";

  export default async function NewPortfolioPage() {
    const user = await getSessionUser();
    if (user?.role !== Role.ADMIN) notFound();

    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col justify-center space-y-6">
        <PageHeader
          title="إضافة محفظة"
          description="ارفع ملف Excel، وسيُستخدم الصف الأول كعناوين للأعمدة."
          icon={FolderPlus}
        />
        <CreatePortfolioForm />
      </div>
    );
  }