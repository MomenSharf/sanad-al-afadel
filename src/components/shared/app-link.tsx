"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

function LoadingLine() {
  const { pending } = useLinkStatus();

  return pending ? (
    <span className="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-primary" />
  ) : null;
}

export default function AppLink({
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      <LoadingLine />
      {children}
    </Link>
  );
}