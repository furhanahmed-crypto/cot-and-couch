"use client";

import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/constants/brand";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { AdminSidebarFooter } from "./admin-sidebar-footer";
import { AdminSidebarNav } from "./admin-sidebar-nav";

type AdminSidebarProps = {
  staffName: string;
  isAdmin: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleSidebar?: () => void;
  /** "rail" sits beside the page on md+; "sheet" fills the phone menu. */
  mode?: "rail" | "sheet";
};

/** Logo: the wordmark when open, the house mark when collapsed. */
function SidebarLogo({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-center border-b border-sidebar-border px-4">
      <Link href={ROUTES.admin.root} onClick={onNavigate} className="inline-flex items-center">
        {collapsed ? (
          <>
            <Image src="/images/logo/logo-mark-light.png" alt="" width={36} height={36} className="size-9 object-contain dark:hidden" />
            <Image src="/images/logo/logo-mark-dark.png" alt="" width={36} height={36} className="hidden size-9 object-contain dark:block" />
          </>
        ) : (
          <>
            <Image src={BRAND.logos.light} alt="" width={BRAND.logos.width} height={BRAND.logos.height} unoptimized className="h-10 w-auto object-contain dark:hidden" />
            <Image src={BRAND.logos.dark} alt="" width={BRAND.logos.width} height={BRAND.logos.height} unoptimized className="hidden h-10 w-auto object-contain dark:block" />
          </>
        )}
        <span className="sr-only">{BRAND.name} admin</span>
      </Link>
    </div>
  );
}

/** Admin side menu, modelled on the Eatrrite admin: 16rem open, 5rem collapsed, same body in the phone sheet. */
export function AdminSidebar({ staffName, isAdmin, collapsed, onNavigate, onToggleSidebar, mode = "rail" }: AdminSidebarProps) {
  const body = (
    <div className="flex h-full flex-col bg-linear-to-b from-sidebar via-sidebar to-secondary/70 text-sidebar-foreground dark:to-sidebar">
      <SidebarLogo collapsed={collapsed} onNavigate={onNavigate} />
      <AdminSidebarNav collapsed={collapsed} isAdmin={isAdmin} onNavigate={onNavigate} />
      <AdminSidebarFooter staffName={staffName} isAdmin={isAdmin} collapsed={collapsed} onToggleSidebar={onToggleSidebar} />
    </div>
  );

  if (mode === "sheet") return <div className="h-full w-full">{body}</div>;

  return (
    <aside
      className={cn(
        "h-dvh min-h-0 w-0 shrink-0 overflow-hidden border-0 bg-sidebar",
        "transition-[width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "md:border-r md:border-sidebar-border",
        collapsed ? "md:w-20" : "md:w-64",
      )}
    >
      <div className="hidden h-full md:block">{body}</div>
    </aside>
  );
}
