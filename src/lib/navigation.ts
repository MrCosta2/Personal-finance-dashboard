import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartColumnBig,
  PiggyBank,
  Wallet,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

// Single source of truth for the dashboard sidebar. Adding a section is a data
// change here, not a JSX change in the component.
export const dashboardNav: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", href: "/dashboard/transactions", icon: ArrowLeftRight },
  { label: "Analytics", href: "/dashboard/analytics", icon: ChartColumnBig },
  { label: "Budgets", href: "/dashboard/budgets", icon: PiggyBank },
  { label: "Accounts", href: "/dashboard/accounts", icon: Wallet },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];
