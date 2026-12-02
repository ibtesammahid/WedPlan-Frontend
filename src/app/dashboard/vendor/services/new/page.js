"use client";

import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import VendorServiceForm from "@/components/vendor-service-form";
import { buttonClasses } from "@/components/ui/button";
import { useAuth } from "@/components/providers";

export default function NewVendorServicePage() {
  const { user } = useAuth();
  const isPremium = user?.subscriptionPlan === "premium";

  return (
    <div>
      <DashboardHeader
        title="Add a new service"
        description="Tell couples about the experience you offer. Your listing will be reviewed before it goes live."
        action={
          <Link
            href="/dashboard/vendor/services"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-4" /> Back to services
          </Link>
        }
      />

      <div className="mb-6 flex gap-3 rounded-2xl border border-gold/30 bg-[#fbf4e4] px-5 py-4 text-sm text-[#7d5f1f]">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          Every new service is reviewed by our admin team before it appears on the site.{" "}
          {isPremium
            ? "Your Premium plan allows unlimited active services."
            : "The free plan allows up to 3 active services at a time. Upgrade to Premium for unlimited listings."}
        </p>
      </div>

      <VendorServiceForm mode="create" />
    </div>
  );
}
