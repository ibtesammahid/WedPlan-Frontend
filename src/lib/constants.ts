import type { Role } from "@/types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const ROLE_HOME: Record<Role, string> = {
  admin: "/dashboard/admin",
  vendor: "/dashboard/vendor",
  customer: "/dashboard/customer",
};

export interface ServiceCategory {
  name: string;
  short: string;
  description: string;
  icon: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    name: "Photography & Videography",
    short: "Photography",
    description: "Capture every glance, tear and dance move.",
    icon: "camera",
  },
  {
    name: "Wedding Venues",
    short: "Venues",
    description: "Gardens, ballrooms and intimate courtyards.",
    icon: "building",
  },
  {
    name: "Decoration & Florist",
    short: "Decor & Flowers",
    description: "Florals, arches and tablescapes that feel like you.",
    icon: "flower",
  },
  {
    name: "Catering Services",
    short: "Catering",
    description: "Menus your guests will talk about for years.",
    icon: "utensils",
  },
  {
    name: "Makeup & Styling",
    short: "Makeup & Styling",
    description: "Soft, long-wear looks for the whole celebration.",
    icon: "sparkles",
  },
  {
    name: "Wedding Fashion",
    short: "Fashion",
    description: "Gowns, suits and heirloom-worthy details.",
    icon: "shirt",
  },
];

export interface DashboardLink {
  href: string;
  label: string;
  icon: string;
}

export const DASHBOARD_LINKS: Record<Role, DashboardLink[]> = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: "home" },
    { href: "/dashboard/vendor/services", label: "My Services", icon: "sparkles" },
    { href: "/dashboard/vendor/services/new", label: "Add Service", icon: "plus" },
    { href: "/dashboard/vendor/requests", label: "Booking Requests", icon: "calendar" },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: "crown" },
    { href: "/dashboard/profile", label: "Profile Settings", icon: "user" },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: "home" },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: "calendar" },
    { href: "/dashboard/profile", label: "Profile Settings", icon: "user" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: "home" },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: "users" },
    { href: "/dashboard/admin/services", label: "Manage Services", icon: "sparkles" },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: "receipt" },
    { href: "/dashboard/profile", label: "Profile Settings", icon: "user" },
  ],
};

export const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-sage-light text-sage border-sage/30",
  accepted: "bg-sage-light text-sage border-sage/30",
  success: "bg-sage-light text-sage border-sage/30",
  rejected: "bg-rose-light text-rose-dark border-rose/30",
  failed: "bg-rose-light text-rose-dark border-rose/30",
  cancelled: "bg-stone-100 text-stone-500 border-stone-200",
};
