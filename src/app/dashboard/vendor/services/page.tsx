"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit3, ImageOff, Plus, Power, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { formatPrice, cn } from "@/lib/utils";
import StatusBadge from "@/components/ui/status-badge";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Modal from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers";
import type { Service, ServiceStatus } from "@/types";

const tabs = ["all", "pending", "approved", "rejected"] as const;

type ServiceTab = (typeof tabs)[number];

function isServiceTab(status: ServiceStatus, tab: ServiceTab): boolean {
  return tab !== "all" && status === tab;
}

export default function VendorServicesPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi<Service[]>("/services/mine");
  const [tab, setTab] = useState<ServiceTab>("all");
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);

  const services = data ?? [];
  const filtered = tab === "all" ? services : services.filter((service) => isServiceTab(service.status, tab));
  const isPremium = user?.subscriptionPlan === "premium";
  const activeCount = services.filter(
    (service) => service.isActive && service.status !== "rejected",
  ).length;

  async function toggleActive(service: Service): Promise<void> {
    setBusyId(service.id);
    try {
      await api(`/services/${service.id}`, {
        method: "PATCH",
        body: { isActive: !service.isActive },
      });
      toast.success(service.isActive ? "Service paused." : "Service is active again.");
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update this service.";
      toast.error(message);
    } finally {
      setBusyId("");
    }
  }

  async function confirmDelete(): Promise<void> {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/services/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Service deleted.");
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not delete this service.";
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <DashboardHeader
        title="My services"
        description="Publish, pause and update your wedding services. New listings are reviewed before they appear publicly."
        action={
          <Link href="/dashboard/vendor/services/new" className={buttonClasses({ size: "sm" })}>
            <Plus className="size-4" /> Add service
          </Link>
        }
      />

      {!isPremium && activeCount >= 3 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-[#fbf4e4] px-5 py-4">
          <p className="text-sm text-[#7d5f1f]">
            You have reached the free plan limit of 3 active services.
          </p>
          <Link href="/dashboard/vendor/subscription" className={buttonClasses({ variant: "rose", size: "sm" })}>
            Upgrade to Premium
          </Link>
        </div>
      )}

      <div className="mb-5 flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-medium capitalize transition",
              tab === item ? "bg-ink text-cream" : "text-ink-soft hover:text-ink",
            )}
          >
            {item} {item === "all" ? `(${services.length})` : `(${services.filter((s) => isServiceTab(s.status, item)).length})`}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={services.length === 0 ? "No services yet" : "Nothing in this status"}
          description={
            services.length === 0
              ? "Add your first service and it will be reviewed by our admin team."
              : "Try another status tab to see your other listings."
          }
          action={
            services.length === 0 ? (
              <Link href="/dashboard/vendor/services/new" className={buttonClasses({ size: "sm" })}>
                <Plus className="size-4" /> Add your first service
              </Link>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setTab("all")}>View all</Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((service) => (
            <article
              key={service.id}
              className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-cream-dark sm:h-24 sm:w-32">
                {service.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={service.images[0]} alt={service.serviceName} className="size-full object-cover" />
                ) : (
                  <div className="grid size-full place-items-center text-ink-soft"><ImageOff className="size-5" /></div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={service.status} />
                  {!service.isActive && <Badge tone="neutral">Paused</Badge>}
                  <Badge tone="rose">{service.category}</Badge>
                </div>
                <h3 className="mt-2 font-display text-xl leading-snug">{service.serviceName}</h3>
                <p className="mt-1 text-sm text-ink-soft">
                  {formatPrice(service.price)} · {service.location}
                </p>
                {service.status === "rejected" && service.rejectionReason && (
                  <p className="mt-2 rounded-lg bg-rose-light px-3 py-2 text-xs text-rose-dark">
                    <strong>Admin note:</strong> {service.rejectionReason}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                <button
                  type="button"
                  onClick={() => toggleActive(service)}
                  disabled={busyId === service.id}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    service.isActive
                      ? "border-sage/30 bg-sage-light text-sage hover:bg-sage/15"
                      : "border-line bg-cream text-ink-soft hover:text-ink",
                  )}
                >
                  <Power className="size-3.5" /> {service.isActive ? "Active" : "Paused"}
                </button>
                <Link
                  href={`/dashboard/vendor/services/${service.id}/edit`}
                  className={buttonClasses({ variant: "outline", size: "sm" })}
                >
                  <Edit3 className="size-3.5" /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(service)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rose/25 bg-rose-light px-3 py-2 text-xs font-medium text-rose-dark hover:bg-rose/20"
                >
                  <Trash2 className="size-3.5" /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this service?"
        description="This removes the listing permanently. Booking requests already received will stay in your history."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Keep service</Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>Delete service</Button>
          </>
        }
      >
        <p className="rounded-xl bg-white p-4 text-sm">
          <strong>{deleteTarget?.serviceName}</strong>
          <span className="mt-1 block text-ink-soft">
            {deleteTarget?.category} · {deleteTarget && formatPrice(deleteTarget.price)}
          </span>
        </p>
      </Modal>
    </div>
  );
}
