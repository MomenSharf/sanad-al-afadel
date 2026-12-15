

import { LoginAside } from "@/components/auth/login-aside";
import { LoginForm } from "@/components/auth/login-form";
import Logo from "@/components/shared/logo";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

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
         {children}
        </div>

        <footer className="text-center text-xs text-muted-foreground">
          © 2026 سند الأفاضل. جميع الحقوق محفوظة.
        </footer>
      </section>
    </main>
  );
}
