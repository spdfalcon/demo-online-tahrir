"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { WorkspaceProvider } from "@/lib/workspace/context";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <WorkspaceProvider>
      <div className="flex h-dvh overflow-hidden bg-slate-100 text-slate-900">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-[1600px] min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-3 sm:p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
