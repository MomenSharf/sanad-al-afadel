"use client";

import * as React from "react";
import { Direction, Tooltip } from "radix-ui";

import { Toaster } from "@/components/ui/sonner";

import { ThemeProvider } from "./theme-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <Direction.Provider dir="rtl">
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <Tooltip.Provider delayDuration={200} skipDelayDuration={300}>
          {children}
          <Toaster />
        </Tooltip.Provider>
      </ThemeProvider>
    </Direction.Provider>
  );
}