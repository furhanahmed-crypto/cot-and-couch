"use client";

import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";

type AdminShellProps = { staffName: string; isAdmin: boolean; children: ReactNode };

/**
 * Sidebar rail on md+ (collapsible), a sheet on phones, top bar, and a scrolling content area.
 * The page scrolls inside <main>, so the sidebar and top bar stay put.
 */
export function AdminShell({ staffName, isAdmin, children }: AdminShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <AdminSidebar staffName={staffName} isAdmin={isAdmin} collapsed={isCollapsed} onToggleSidebar={() => setIsCollapsed((value) => !value)} />

      <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
        <SheetContent side="left" className="w-64 max-w-[85vw] p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Admin menu</SheetTitle>
          </SheetHeader>
          <AdminSidebar mode="sheet" staffName={staffName} isAdmin={isAdmin} collapsed={false} onNavigate={() => setIsMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AdminHeader onMobileMenuClick={() => setIsMobileNavOpen(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
