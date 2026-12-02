"use client";

import RequireAuth from "@/components/auth-guard";

export default function VendorDashboardLayout({ children }) {
  return <RequireAuth roles={["vendor"]}>{children}</RequireAuth>;
}
