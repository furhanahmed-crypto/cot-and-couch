import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  ReceiptText,
  Settings,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";

type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Hidden from the team role. */
  isAdminOnly?: boolean;
};

type AdminNavSection = { title: string; items: AdminNavItem[] };

/**
 * Sidebar of the team console. Team users see everything not marked admin-only.
 * Media stays at `/admin/media` but is not linked here (gallery / reels are edited by URL or later).
 */
const ADMIN_NAV: AdminNavSection[] = [
  { title: "Overview", items: [{ label: "Dashboard", href: ROUTES.admin.root, icon: LayoutDashboard }] },
  {
    title: "Catalogue",
    items: [
      { label: "Products", href: ROUTES.admin.products, icon: Boxes },
      { label: "Categories", href: ROUTES.admin.categories, icon: FolderTree, isAdminOnly: true },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Orders", href: ROUTES.admin.orders, icon: ReceiptText },
      { label: "Leads", href: ROUTES.admin.leads, icon: UserRound },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "Store", href: ROUTES.admin.settings, icon: Settings, isAdminOnly: true },
      { label: "Team", href: ROUTES.admin.team, icon: Users, isAdminOnly: true },
    ],
  },
];

/** Sections and items this role may see; empty sections are dropped. */
export function getAdminNav(isAdmin: boolean): AdminNavSection[] {
  return ADMIN_NAV.map((section) => ({
    ...section,
    items: section.items.filter((item) => isAdmin || !item.isAdminOnly),
  })).filter((section) => section.items.length > 0);
}

/** Dashboard matches only itself; other items also match their sub-pages. */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === ROUTES.admin.root) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
