"use client";

import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import DashboardHeader from "@/components/dashboard-header";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { formatDate, formatPrice } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import type { Booking, Service, User } from "@/types";

export default function VendorOverviewPage() {
  const { user } = useAuth();
  const services = useApi<Service[]>("/services/mine");
  const bookings = useApi<Booking[]>("/bookings/vendor");
  const profile = useApi<User>("/users/me");

  const serviceList = services.data ?? [];
  const bookingList = bookings.data ?? [];
  const profileData = profile.data;
  const plan = profileData?.subscriptionPlan ?? "free";
  const loading = services.loading || bookings.loading || profile.loading;

  const activeServices = serviceList.filter(
    (service) => service.status === "approved" && service.isActive,
  );
  const pendingRequests = bookingList.filter((booking) => booking.status === "pending");
  const acceptedBookings = bookingList.filter((booking) => booking.status === "accepted");

  if (loading) {
    return (
      <div>
        <DashboardHeader title="Vendor overview" description="A quick look at your listings and booking requests." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </div>
        <Skeleton className="mt-6 h-64" />
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] || "vendor"}`}
        description="A quick look at your listings and the couples waiting to hear from you."
        action={
          <Link href="/dashboard/vendor/services/new" className={buttonClasses({ size: "sm" })}>
            <Plus className="size-4" /> Add service
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Sparkles} label="Total services" value={serviceList.length} hint={`${activeServices.length} live on the site`} />
        <StatCard icon={CheckCircle2} label="Active services" value={activeServices.length} tone="sage" hint="Approved and visible" />
        <StatCard icon={Clock} label="Pending requests" value={pendingRequests.length} tone="gold" hint="Waiting for your reply" />
        <StatCard icon={CalendarCheck} label="Accepted bookings" value={acceptedBookings.length} tone="sage" hint="Confirmed celebrations" />
        <StatCard
          icon={BadgeCheck}
          label="Subscription plan"
          value={plan === "premium" ? "Premium" : "Free"}
          tone={plan === "premium" ? "gold" : "rose"}
          hint={plan === "premium" ? "Unlimited services" : "Up to 3 active services"}
        />
        <StatCard
          icon={TrendingUp}
          label="Profile"
          value={profileData?.businessName ? "Complete" : "Add business name"}
          tone="ink"
          hint={profileData?.businessName || "Shown to couples on listings"}
        />
      </div>

      {services.error || bookings.error ? (
        <p className="mt-4 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          {services.error || bookings.error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl">Recent booking requests</h2>
              <p className="text-sm text-ink-soft">The newest couples who reached out.</p>
            </div>
            <Link href="/dashboard/vendor/requests" className={buttonClasses({ variant: "outline", size: "sm" })}>
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {bookingList.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No booking requests yet"
                description="Once couples send requests for your services, they will appear here."
              />
            ) : (
              <ul className="space-y-3">
                {bookingList.slice(0, 4).map((booking) => (
                  <li key={booking.id} className="rounded-xl border border-line bg-cream/50 p-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar src={booking.customer?.image} name={booking.customer?.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{booking.customer?.name || "Customer"}</p>
                          <p className="truncate text-xs text-ink-soft">
                            {booking.service?.serviceName || "Service removed"}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-3.5 text-rose" /> {formatDate(booking.eventDate)}
                      </span>
                      <span>{booking.eventLocation}</span>
                      {booking.service && <span className="font-medium text-ink">{formatPrice(booking.service.price)}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-2xl">Subscription</h2>
            </CardHeader>
            <CardContent>
              {plan === "premium" ? (
                <div className="rounded-xl bg-[#fbf4e4] p-4">
                  <Badge tone="gold"><BadgeCheck className="size-3" /> Premium active</Badge>
                  <p className="mt-2 text-sm text-ink-soft">
                    Unlimited services and the premium badge are active until{" "}
                    <strong className="text-ink">{formatDate(profileData?.subscriptionExpiresAt ?? "")}</strong>.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-cream p-4">
                  <p className="text-sm text-ink-soft">
                    You are on the free plan, which allows up to 3 active services.
                  </p>
                  <Link
                    href="/dashboard/vendor/subscription"
                    className={buttonClasses({ variant: "rose", size: "sm", className: "mt-3" })}
                  >
                    Upgrade to Premium
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="font-display text-2xl">Services needing attention</h2>
            </CardHeader>
            <CardContent>
              {serviceList.filter((service) => service.status !== "approved").length === 0 ? (
                <p className="text-sm text-ink-soft">All your services are approved. Beautiful work.</p>
              ) : (
                <ul className="space-y-3">
                  {serviceList
                    .filter((service) => service.status !== "approved")
                    .slice(0, 4)
                    .map((service) => (
                      <li key={service.id} className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{service.serviceName}</p>
                          <p className="text-xs text-ink-soft">
                            {service.status === "rejected" && service.rejectionReason
                              ? service.rejectionReason
                              : "Waiting for admin review"}
                          </p>
                        </div>
                        <StatusBadge status={service.status} />
                      </li>
                    ))}
                </ul>
              )}
              <Link
                href="/dashboard/vendor/services"
                className="mt-4 inline-flex text-sm font-medium text-rose-dark hover:underline"
              >
                Manage services
              </Link>
            </CardContent>
          </Card>

          {!profileData?.businessName && (
            <div className="rounded-2xl border border-rose/20 bg-rose-light/60 p-5">
              <p className="font-medium">Complete your vendor profile</p>
              <p className="mt-1 text-sm text-ink-soft">
                Add a business name and profile photo so couples recognise you.
              </p>
              <Link href="/dashboard/profile" className={buttonClasses({ size: "sm", className: "mt-3" })}>
                Update profile
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Link
          href="/services"
          className="text-sm font-medium text-rose-dark transition hover:text-rose"
        >
          See how couples see your services
        </Link>
      </div>
    </div>
  );
}
