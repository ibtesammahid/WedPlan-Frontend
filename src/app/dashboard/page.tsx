"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers";
import { ROLE_HOME } from "@/lib/constants";
import PageLoader from "@/components/ui/page-loader";

/** /dashboard sends each role to its own home. */
export default function DashboardIndexPage() {
  const { user, isPending } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (user?.role) {
      router.replace(ROLE_HOME[user.role] || "/");
    }
  }, [user, isPending, router]);

  return <PageLoader label="Opening your dashboard…" />;
}
