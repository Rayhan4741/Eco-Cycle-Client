import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  CreditCard,
  UserCircle,
} from "lucide-react";
import type { NavItem } from "./DashboardShell";

export const CUSTOMER_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/request-pickup", label: "Request Pickup", icon: PlusCircle },
  { href: "/dashboard/requests", label: "My Requests", icon: ClipboardList },
  { href: "/dashboard/payments", label: "Payment History", icon: CreditCard },
  { href: "/dashboard/profile", label: "My Profile", icon: UserCircle },
];
