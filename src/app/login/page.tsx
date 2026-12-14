// src/app/login/page.tsx
import { headers } from "next/headers";
import { redirect } from "next/navigation";


import { auth } from "@/lib/auth";
import { LoginAside } from "@/components/auth/login-aside";
import Logo from "@/components/shared/logo";
import { LoginForm } from "@/components/auth/login-form";

type Props = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  // Already signed in? Skip the login screen.
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/");

  const { callbackUrl } = await searchParams;

  return (
    <main
      dir="rtl"
      lang="ar"
      className="min-h-svh bg-background lg:grid lg:grid-cols-2"
    >
      {/* Panel is first in the DOM, so in RTL it sits on the right */}
      <LoginAside />

      <section className="flex min-h-svh flex-col px-6 py-8 sm:px-10 lg:min-h-0">
        <header>
          <Logo />
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm space-y-8">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight">
                تسجيل الدخول
              </h1>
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
        </div>

        <footer className="text-center text-xs text-muted-foreground">
          © 2026 سند الأفاضل. جميع الحقوق محفوظة.
        </footer>
      </section>
    </main>
  );
}