import {
  LayoutDashboard,
  ClipboardList,
  Layers,
  Users,
  MapPin,
} from "lucide-react";
import type { NavItem } from "./DashboardShell";

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview & Analytics", icon: LayoutDashboard },
  { href: "/admin/requests", label: "Collection Requests", icon: ClipboardList },
  { href: "/admin/categories", label: "Waste Categories", icon: Layers },
  { href: "/admin/operators", label: "Operators", icon: Users },
  { href: "/admin/areas", label: "Collection Areas", icon: MapPin },
];
