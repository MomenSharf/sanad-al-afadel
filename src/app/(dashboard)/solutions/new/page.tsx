import { redirect } from "next/navigation";

import { SolutionForm } from "@/components/solutions/solution-form";
import { Role } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";

export default async function NewSolutionPage() {
  const user = await requireUser();
  if (user.role === Role.MANAGER) redirect("/solutions");

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4">
      <h1 className="text-2xl font-bold">إضافة حل جديد</h1>
      <SolutionForm />
    </div>
  );
}