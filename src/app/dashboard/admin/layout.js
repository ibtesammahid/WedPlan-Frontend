"use client";

import RequireAuth from "@/components/auth-guard";

export default function AdminDashboardLayout({ children }) {
  return <RequireAuth roles={["admin"]}>{children}</RequireAuth>;
}
