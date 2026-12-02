"use client";

import RequireAuth from "@/components/auth-guard";

export default function CustomerDashboardLayout({ children }) {
  return <RequireAuth roles={["customer"]}>{children}</RequireAuth>;
}
