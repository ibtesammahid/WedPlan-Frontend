"use client";

import type { ReactNode } from "react";
import RequireAuth from "@/components/auth-guard";

export default function VendorDashboardLayout({ children }: { children: ReactNode }) {
  return <RequireAuth roles={["vendor"]}>{children}</RequireAuth>;
}
