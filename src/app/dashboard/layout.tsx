"use client";

import type { ReactNode } from "react";
import RequireAuth from "@/components/auth-guard";
import DashboardShell from "@/components/dashboard-shell";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <DashboardShell>{children}</DashboardShell>
    </RequireAuth>
  );
}
