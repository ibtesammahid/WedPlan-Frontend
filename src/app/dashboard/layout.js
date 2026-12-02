"use client";

import RequireAuth from "@/components/auth-guard";
import DashboardShell from "@/components/dashboard-shell";

export default function DashboardLayout({ children }) {
  return (
    <RequireAuth>
      <DashboardShell>{children}</DashboardShell>
    </RequireAuth>
  );
}
