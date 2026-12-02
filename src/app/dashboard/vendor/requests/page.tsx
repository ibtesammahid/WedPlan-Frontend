"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CalendarDays,
  Check,
  CheckCircle2,
  Inbox,
  MapPin,
  MessageSquare,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { cn, formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import Avatar from "@/components/ui/avatar";
import Button, { buttonClasses } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Modal from "@/components/ui/modal";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Booking, BookingStatus } from "@/types";

type BookingTab = "all" | BookingStatus;

const tabs: ReadonlyArray<{ key: BookingTab; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
  { key: "cancelled", label: "Cancelled" },
];

function countByStatus(bookings: Booking[], status: BookingStatus): number {
  return bookings.filter((booking) => booking.status === status).length;
}

export default function VendorRequestsPage() {
  const { data, loading, error, reload } = useApi<Booking[]>("/bookings/vendor");
  const [tab, setTab] = useState<BookingTab>("all");
  const [busyId, setBusyId] = useState("");
  const [busyStatus, setBusyStatus] = useState("");
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);

  const bookings = data ?? [];
  const counts: Record<BookingTab, number> = {
    all: bookings.length,
    pending: countByStatus(bookings, "pending"),
    accepted: countByStatus(bookings, "accepted"),
    rejected: countByStatus(bookings, "rejected"),
    cancelled: countByStatus(bookings, "cancelled"),
  };
  const filtered =
    tab === "all" ? bookings : bookings.filter((booking) => booking.status === tab);

  async function updateStatus(
    booking: Booking | null,
    status: "accepted" | "rejected",
  ): Promise<void> {
    if (!booking) return;

    setBusyId(booking.id);
    setBusyStatus(status);

    try {
      await api(`/bookings/${booking.id}/status`, {
        method: "PATCH",
        body: { status },
      });
      toast.success(
        status === "accepted"
          ? "Booking accepted. The couple can now see your confirmation."
          : "Booking declined. The couple has been notified.",
      );
      if (status === "rejected") setRejectTarget(null);
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update this request.";
      toast.error(message);
    } finally {
      setBusyId("");
      setBusyStatus("");
    }
  }

  const rejecting = Boolean(
    rejectTarget && busyId === rejectTarget.id && busyStatus === "rejected",
  );

  return (
    <div>
      <DashboardHeader
        title="Booking requests"
        description="Couples who would love to work with you. Accept the ones that fit and gently decline the rest."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Inbox} label="Total requests" value={bookings.length} hint="All time" />
        <StatCard
          icon={CalendarClock}
          label="Pending"
          value={counts.pending}
          tone="gold"
          hint="Waiting for your reply"
        />
        <StatCard
          icon={CheckCircle2}
          label="Accepted"
          value={counts.accepted}
          tone="sage"
          hint="Confirmed celebrations"
        />
        <StatCard
          icon={XCircle}
          label="Declined"
          value={counts.rejected}
          tone="rose"
          hint={`${counts.cancelled} cancelled by couples`}
        />
      </div>

      {error && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          <p>{error}</p>
          <Button size="sm" variant="outline" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      <div className="mb-5 mt-6 flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
        {tabs.map((item) => (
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

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-52" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={tab === "all" ? CalendarClock : Inbox}
          title={bookings.length === 0 ? "No booking requests yet" : `No ${tab} requests`}
          description={
            bookings.length === 0
              ? "When couples send requests for your services, their event details will appear here."
              : "Try another tab to see the rest of your requests."
          }
          action={
            bookings.length === 0 ? (
              <Link href="/dashboard/vendor/services" className={buttonClasses({ size: "sm" })}>
                View my services
              </Link>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setTab("all")}>
                View all requests
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar src={booking.customer?.image} name={booking.customer?.name} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{booking.customer?.name || "Couple"}</p>
                    {booking.customer?.email && (
                      <p className="truncate text-xs text-ink-soft">{booking.customer.email}</p>
                    )}
                  </div>
                </div>
                <StatusBadge status={booking.status} />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-cream/60 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-ink-soft">Service</p>
                  <p className="mt-1 text-sm font-medium">
                    {booking.service?.serviceName || "Service removed"}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {booking.service?.category || "Unavailable"}
                    {booking.service ? ` · ${formatPrice(booking.service.price)}` : ""}
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-cream/60 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-ink-soft">Event</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                    <CalendarDays className="size-3.5 shrink-0 text-rose" />
                    {formatDate(booking.eventDate)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft">
                    <MapPin className="size-3.5 shrink-0 text-rose" />
                    {booking.eventLocation}
                  </p>
                </div>
              </div>

              {booking.message && (
                <p className="mt-3 rounded-xl bg-cream px-4 py-3 text-sm leading-relaxed text-ink-soft">
                  <MessageSquare className="mr-1.5 inline size-3.5 text-rose" />
                  {booking.message}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink-soft">
                  Requested {formatDateTime(booking.createdAt ?? "")}
                </p>

                {booking.status === "pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      className="bg-sage text-white hover:bg-sage/90"
                      loading={busyId === booking.id && busyStatus === "accepted"}
                      disabled={busyId === booking.id}
                      onClick={() => updateStatus(booking, "accepted")}
                    >
                      <Check className="size-4" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === booking.id}
                      onClick={() => setRejectTarget(booking)}
                    >
                      <X className="size-4" /> Decline
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-ink-soft">No action needed</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => {
          if (!rejecting) setRejectTarget(null);
        }}
        title="Decline this request?"
        description="The couple will see that you are not available for this event. This cannot be undone."
        footer={
          <>
            <Button variant="ghost" disabled={rejecting} onClick={() => setRejectTarget(null)}>
              Keep request
            </Button>
            <Button
              variant="danger"
              loading={rejecting}
              onClick={() => updateStatus(rejectTarget, "rejected")}
            >
              Decline request
            </Button>
          </>
        }
      >
        {rejectTarget && (
          <div className="rounded-xl bg-white p-4 text-sm">
            <p className="font-medium">{rejectTarget.customer?.name || "Couple"}</p>
            <p className="mt-1 text-ink-soft">
              {rejectTarget.service?.serviceName || "Service removed"} ·{" "}
              {formatDate(rejectTarget.eventDate)}
            </p>
            <p className="mt-0.5 text-xs text-ink-soft">{rejectTarget.eventLocation}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
