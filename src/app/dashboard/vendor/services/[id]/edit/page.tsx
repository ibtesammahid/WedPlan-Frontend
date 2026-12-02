"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import VendorServiceForm from "@/components/vendor-service-form";
import { useAuth } from "@/components/providers";
import Button, { buttonClasses } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import PageLoader from "@/components/ui/page-loader";
import { api } from "@/lib/api";
import type { Service } from "@/types";

export default function EditVendorServicePage() {
  const params = useParams();
  const id = params?.id;
  const { user } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) return;

    let active = true;

    api<{ data: Service }>(`/services/${id}`)
      .then((result) => {
        if (active) setService(result.data);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load this service.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  if (loading) {
    return <PageLoader label="Loading your service…" />;
  }

  if (error || !service) {
    return (
      <div>
        <DashboardHeader title="Edit service" />
        <EmptyState
          icon={ShieldAlert}
          title="This service could not be opened"
          description={error || "It may have been removed, or it does not belong to you."}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setService(null);
                  setError("");
                  setLoading(true);
                  setReloadKey((key) => key + 1);
                }}
              >
                Try again
              </Button>
              <Link href="/dashboard/vendor/services" className={buttonClasses()}>
                Back to my services
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  // The API only returns full details of other vendors' approved services,
  // so be clear when this listing belongs to someone else.
  if (user && String(service.vendorId) !== user.id) {
    return (
      <div>
        <DashboardHeader title="Edit service" />
        <EmptyState
          icon={ShieldAlert}
          title="You can only edit your own services"
          description="This listing belongs to another vendor. Head back to your services to manage your own."
          action={
            <Link href="/dashboard/vendor/services" className={buttonClasses()}>
              Back to my services
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title="Edit service"
        description="Update your listing details and photos. Your current approval status is shown alongside the form."
        action={
          <Link
            href="/dashboard/vendor/services"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-4" /> Back to services
          </Link>
        }
      />

      <VendorServiceForm mode="edit" initialService={service} />
    </div>
  );
}
