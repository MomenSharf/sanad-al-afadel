import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";

import { AppProviders } from "@/components/providers/app-providers";

import "./globals.css";

import { redirect } from "next/navigation";

import { getSessionUser, requireUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});
export const metadata: Metadata = {
  title: "سند الأفاضل",
  description: "النظام الداخلي لإدارة العمليات",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = requireUser();

  if (!user) {
    redirect("/login");
  }

  console.log(user);
  
  
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={cn("font-sans", inter.className)}
    >
      <body className={`${cairo.className} font-sans antialiased`}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
