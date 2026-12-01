"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getAdminNav, isNavItemActive } from "@/constants/admin-nav";
import { cn } from "@/lib/utils";

type AdminSidebarNavProps = { collapsed: boolean; isAdmin: boolean; onNavigate?: () => void };

/** Same look as the elevated primary button (globals.css), used for the current page. */
const ACTIVE = "btn-elevated btn-primary ![background-clip:padding-box,border-box]";
const IDLE = "text-sidebar-foreground/75 hover:translate-x-0.5 hover:bg-secondary hover:text-primary motion-reduce:hover:translate-x-0";

/** One flat list of page links. Collapsed: icons only, each with a tooltip. */
export function AdminSidebarNav({ collapsed, isAdmin, onNavigate }: AdminSidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className={cn("min-h-0 flex-1 space-y-1.5 overflow-y-auto", collapsed ? "p-3" : "p-4")}>
      {getAdminNav(isAdmin)
        .flatMap((section) => section.items)
        .map((item) => {
            const isActive = isNavItemActive(item.href, pathname);
            const link = (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group/nav relative flex items-center gap-3 rounded-2xl text-sm font-medium transition-[background-color,color,translate] duration-300",
                  collapsed ? "justify-center px-4 py-4" : "px-4 py-2.5",
                  isActive ? ACTIVE : IDLE,
                )}
              >
                <item.icon className={cn("size-4 shrink-0 transition-colors", isActive ? "text-secondary" : "group-hover/nav:text-primary")} aria-hidden />
                {collapsed ? <span className="sr-only">{item.label}</span> : <span>{item.label}</span>}
                {isActive && !collapsed ? <span aria-hidden className="ml-auto size-1.5 rounded-full bg-secondary" /> : null}
              </Link>
            );
            if (!collapsed) return <div key={item.href}>{link}</div>;
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger delay={0} render={<div className="w-full" />}>
                  {link}
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={10}>
                  <p className="font-medium">{item.label}</p>
                </TooltipContent>
              </Tooltip>
            );
        })}
    </nav>
  );
}
