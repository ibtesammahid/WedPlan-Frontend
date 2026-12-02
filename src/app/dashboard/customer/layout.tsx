"use client";

import type { ReactNode } from "react";
import RequireAuth from "@/components/auth-guard";

export default function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  return <RequireAuth roles={["customer"]}>{children}</RequireAuth>;
}
