// src/app/login/page.tsx

import { LoginAside } from "@/components/auth/login-aside";
import { LoginForm } from "@/components/auth/login-form";
import Logo from "@/components/shared/logo";

type Props = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export const instant = false;

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="w-full max-w-sm space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">تسجيل الدخول</h1>
        <p className="text-sm text-muted-foreground">
          أدخل بيانات حسابك للمتابعة إلى لوحة التحكم.
        </p>
      </div>

      <LoginForm redirectTo={callbackUrl} />

      <p className="text-center text-sm text-muted-foreground">
        نسيت كلمة المرور أو ليس لديك حساب؟
        <br />
        تواصل مع مسؤول النظام.
      </p>
    </div>
  );
}
