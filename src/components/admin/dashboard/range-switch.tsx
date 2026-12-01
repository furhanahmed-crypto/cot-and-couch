import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { DASHBOARD_RANGES, type DashboardRange } from "@/types/dashboard";

const RANGE_LABELS: Record<DashboardRange, string> = { "7d": "Last 7 days", "30d": "Last 30 days" };

/** Two links that set `?range=`. Plain links, so it works without JavaScript. */
export function RangeSwitch({ current }: { current: DashboardRange }) {
  return (
    <nav aria-label="Date range" className="inline-flex gap-0.5 rounded-xl border border-border bg-muted/50 p-1">
      {DASHBOARD_RANGES.map((range) => (
        <Link
          key={range}
          href={range === "7d" ? ROUTES.admin.root : `${ROUTES.admin.root}?range=${range}`}
          aria-current={range === current ? "page" : undefined}
          className={cn(
            buttonVariants({ variant: range === current ? "default" : "ghost", size: "sm" }),
            "px-3",
            range !== current && "text-muted-foreground",
          )}
        >
          {RANGE_LABELS[range]}
        </Link>
      ))}
    </nav>
  );
}
