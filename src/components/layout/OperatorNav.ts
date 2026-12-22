import { LayoutDashboard, Truck, Recycle, UserCircle } from "lucide-react";
import type { NavItem } from "./DashboardShell";

export const OPERATOR_NAV: NavItem[] = [
  { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/operator/requests", label: "Assigned Requests", icon: Truck },
  { href: "/operator/recycling", label: "Waste Sorting & Recycling", icon: Recycle },
  { href: "/operator/profile", label: "My Profile", icon: UserCircle },
];
