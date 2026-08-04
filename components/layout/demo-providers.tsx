"use client";

import type { ReactNode } from "react";
import { DemoStoreProvider } from "@/lib/demo/store";
import { PersonaProvider } from "@/lib/demo/persona";
import { ThemeProvider } from "@/lib/demo/theme";
import { ToastProvider } from "@/lib/demo/toast";
import { WorkspaceProvider } from "@/lib/workspace/context";

/**
 * ترتیب مهم است: نقش بالاتر از فیلتر سراسری است چون نقش، محل و کانال را قفل می‌کند.
 */
export function DemoProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <DemoStoreProvider>
          <PersonaProvider>
            <WorkspaceProvider>{children}</WorkspaceProvider>
          </PersonaProvider>
        </DemoStoreProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
