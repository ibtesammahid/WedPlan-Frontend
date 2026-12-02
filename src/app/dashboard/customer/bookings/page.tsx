"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ImageOff,
  MapPin,
  MessageSquare,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Modal from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/ui/status-badge";
import type { Booking, BookingStatus } from "@/types";

type TabKey = "all" | BookingStatus;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
  { key: "cancelled", label: "Cancelled" },
];

export default function CustomerBookingsPage() {
  const { data, loading, error, reload } = useApi<Booking[]>("/bookings/mine");
  const [tab, setTab] = useState<TabKey>("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const bookingList = data ?? [];

  const counts: Record<TabKey, number> = {
    all: bookingList.length,
    pending: bookingList.filter((booking) => booking.status === "pending").length,
    accepted: bookingList.filter((booking) => booking.status === "accepted").length,
    rejected: bookingList.filter((booking) => booking.status === "rejected").length,
    cancelled: bookingList.filter((booking) => booking.status === "cancelled").length,
  };

  const sortedBookings = [...bookingList].sort(
    (a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime(),
  );
  const filteredBookings =
    tab === "all" ? sortedBookings : sortedBookings.filter((booking) => booking.status === tab);

  async function confirmCancel() {
    if (!cancelTarget) return;

    setCancelling(true);
    try {
      await api(`/bookings/${cancelTarget.id}/cancel`, { method: "PATCH" });
      toast.success("Your booking request was cancelled.");
      setCancelTarget(null);
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel this request.");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div>
      <DashboardHeader
        title="My bookings"
        description="Every request you have sent, all in one calm place. Cancel a request while it is still pending."
        action={
          <Link href="/services" className={buttonClasses({ size: "sm" })}>
            Find more vendors
          </Link>
        }
      />

      <div className="mb-5 flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-medium transition",
              tab === item.key ? "bg-ink text-cream" : "text-ink-soft hover:text-ink",
            )}
          >
            {item.label} ({counts[item.key]})
          </button>
        ))}
      </div>

      {error ? (
        <EmptyState
          icon={XCircle}
          title="We could not load your bookings"
          description={error}
          action={<Button onClick={reload}>Try again</Button>}
        />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={bookingList.length === 0 ? "No bookings yet" : "Nothing in this status"}
          description={
            bookingList.length === 0
              ? "When you find a vendor you love, send a request and track every reply here."
              : "Try another tab to see your other booking requests."
          }
          action={
            bookingList.length === 0 ? (
              <Link href="/services" className={buttonClasses({ size: "sm" })}>
                Browse wedding services
              </Link>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setTab("all")}>
                View all bookings
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => {
            const service = booking.service;
            const vendorName = service?.vendor?.businessName || service?.vendor?.name;

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-line bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-cream-dark sm:h-28 sm:w-36">
                    {service?.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={service.images[0]}
                        alt={service.serviceName}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="grid size-full place-items-center text-ink-soft">
                        <ImageOff className="size-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {service?.category && <Badge tone="rose">{service.category}</Badge>}
                      <StatusBadge status={booking.status} />
                      <span className="text-xs text-ink-soft">
                        Requested {formatDate(booking.createdAt)}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-xl leading-snug">
                      {service?.serviceName || "Service no longer available"}
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                      {service && (
                        <span className="font-semibold text-ink">{formatPrice(service.price)}</span>
                      )}
                      {vendorName && <span>{vendorName}</span>}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-rose" />
                        {formatDate(booking.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-rose" />
                        {booking.eventLocation || "Location not set"}
                      </span>
                    </div>

                    {booking.message && (
                      <p className="mt-3 rounded-xl bg-cream px-3.5 py-2.5 text-sm text-ink-soft">
                        <MessageSquare className="mr-1.5 inline size-3.5 text-rose" />
                        {booking.message}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 lg:w-44">
                    {booking.status === "pending" && (
                      <>
                        <p className="text-xs text-ink-soft">
                          Changed your mind? You can cancel while the vendor is still deciding.
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCancelTarget(booking)}
                        >
                          <XCircle className="size-3.5" /> Cancel request
                        </Button>
                      </>
                    )}

                    {booking.status === "accepted" && (
                      <>
                        <p className="rounded-xl bg-sage-light px-3 py-2 text-xs text-sage">
                          The vendor accepted your request. They will be in touch soon.
                        </p>
                        {service && (
                          <Link
                            href={`/services/${service.id}`}
                            className={buttonClasses({ variant: "outline", size: "sm" })}
                          >
                            View service
                          </Link>
                        )}
                      </>
                    )}

                    {booking.status === "rejected" && (
                      <p className="rounded-xl bg-rose-light px-3 py-2 text-xs text-rose-dark">
                        The vendor could not take this booking.
                      </p>
                    )}

                    {booking.status === "cancelled" && (
                      <p className="rounded-xl bg-cream px-3 py-2 text-xs text-ink-soft">
                        You cancelled this request.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel this booking request?"
        description="The vendor will no longer see this request. You can always send a new one later."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>
              Keep request
            </Button>
            <Button variant="danger" loading={cancelling} onClick={confirmCancel}>
              Cancel request
            </Button>
          </>
        }
      >
        <div className="rounded-xl bg-white p-4 text-sm">
          <strong>{cancelTarget?.service?.serviceName || "Booking request"}</strong>
          <span className="mt-1 block text-ink-soft">
            {formatDate(cancelTarget?.eventDate)} · {cancelTarget?.eventLocation || "Location not set"}
          </span>
        </div>
      </Modal>
    </div>
  );
}
