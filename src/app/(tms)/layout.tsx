"use client";

import React, { useState } from "react";
import { GlassHeader } from "@/components/shell/GlassHeader";
import { CollapsibleSidebar } from "@/components/shell/CollapsibleSidebar";

export default function TmsWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F8FAFC] text-[#0F172A]">
      <GlassHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <div className="flex flex-1 min-h-0">
        <CollapsibleSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main className="min-w-0 flex-1 overflow-x-clip px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
