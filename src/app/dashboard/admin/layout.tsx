"use client";

import type { ReactNode } from "react";
import RequireAuth from "@/components/auth-guard";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return <RequireAuth roles={["admin"]}>{children}</RequireAuth>;
}
