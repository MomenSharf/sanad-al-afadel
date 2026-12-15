// src/app/change-password/page.tsx

import { ChangePasswordForm } from "@/components/auth/change-password-form";

type Props = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function ChangePasswordPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="w-full max-w-sm space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">تغيير كلمة المرور</h1>
        <p className="text-sm text-muted-foreground">
          لأسباب أمنية، يجب تغيير كلمة المرور المؤقتة قبل المتابعة إلى لوحة التحكم.
        </p>
      </div>

      <ChangePasswordForm redirectTo={callbackUrl} />

      <p className="text-center text-sm text-muted-foreground">
        واجهت مشكلة في تغيير كلمة المرور؟
        <br />
        تواصل مع مسؤول النظام.
      </p>
    </div>
  );
}