"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

export const SolutionBlockEditor = dynamic(() => import("./block-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

export type { EditorContent } from "./block-editor";