"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ROUTES } from "@/constants/routes";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

type AdminSidebarFooterProps = {
  staffName: string;
  isAdmin: boolean;
  collapsed: boolean;
  /** Missing in the phone sheet, which cannot collapse. */
  onToggleSidebar?: () => void;
};

const ROW = "flex w-full items-center gap-3 rounded-2xl text-sm font-medium text-sidebar-foreground/75 transition hover:bg-secondary hover:text-secondary-foreground";

function toInitials(name: string): string {
  return name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

/** Collapsed rail: show the label as a tooltip instead. */
function WithTooltip({ collapsed, label, children }: { collapsed: boolean; label: string; children: ReactNode }) {
  if (!collapsed) return children;
  return (
    <Tooltip>
      <TooltipTrigger delay={0} render={<div className="w-full" />}>
        {children}
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>
        <p className="font-medium">{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}

/** The signed-in person with log out, then the collapse switch (as in the Eatrrite admin). */
export function AdminSidebarFooter({ staffName, isAdmin, collapsed, onToggleSidebar }: AdminSidebarFooterProps) {
  const router = useRouter();
  const role = isAdmin ? "Admin" : "Team";
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  async function logOut() {
    await authClient.signOut();
    router.replace(ROUTES.login);
  }

  return (
    <div className={cn("space-y-2 border-t border-sidebar-border", collapsed ? "p-3" : "p-4")}>
      {collapsed ? (
        <WithTooltip collapsed label={`Log out (${staffName})`}>
          <button type="button" onClick={logOut} aria-label="Log out" className={cn(ROW, "justify-center px-4 py-4")}>
            <LogOut className="size-4 shrink-0" />
          </button>
        </WithTooltip>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl bg-card/80 p-2 ring-1 ring-sidebar-border">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {toInitials(staffName)}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium">{staffName}</p>
            <p className="text-xs text-sidebar-foreground/60">{role}</p>
          </div>
          <WithTooltip collapsed={false} label="Log out">
            <button type="button" onClick={logOut} aria-label="Log out" title="Log out" className="grid size-8 shrink-0 place-items-center rounded-lg text-sidebar-foreground/70 transition hover:bg-secondary hover:text-foreground">
              <LogOut className="size-4" />
            </button>
          </WithTooltip>
        </div>
      )}
      {onToggleSidebar ? (
        <WithTooltip collapsed={collapsed} label={toggleLabel}>
          <button type="button" onClick={onToggleSidebar} aria-label={toggleLabel} className={cn(ROW, collapsed ? "justify-center px-4 py-4" : "px-4 py-2.5")}>
            <ToggleIcon className="size-4 shrink-0" />
            {collapsed ? null : <span>Collapse sidebar</span>}
          </button>
        </WithTooltip>
      ) : null}
    </div>
  );
}
