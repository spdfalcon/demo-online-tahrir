"use client";

import { Suspense, useState } from "react";
import { CommandPalette } from "@/components/layout/command-palette";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { DemoProviders } from "@/components/layout/demo-providers";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <DemoProviders>
      <div className="app-canvas flex h-dvh overflow-hidden text-slate-900">
        {/* منو کوئری URL را می‌خواند (مثل /contacts?type=customer) پس طبق
            مستندات Next باید داخل Suspense باشد تا بقیهٔ صفحه prerender بماند */}
        <Suspense fallback={<div className="hidden w-70 shrink-0 lg:block" />}>
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </Suspense>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-[1600px] min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-4 lg:p-6">
            {children}
          </main>
        </div>
        <CommandPalette />
      </div>
    </DemoProviders>
  );
}
