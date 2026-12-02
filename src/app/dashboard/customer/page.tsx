"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  ImageOff,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import DashboardHeader from "@/components/dashboard-header";
import ServiceCard from "@/components/service-card";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Button, { buttonClasses } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { formatDate } from "@/lib/utils";
import type { Booking, Service } from "@/types";

function localDateKey(date: Date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function ServiceThumb({
  service,
  className = "size-14",
}: {
  service?: Service | null;
  className?: string;
}) {
  return (
    <div className={`shrink-0 overflow-hidden rounded-xl bg-cream-dark ${className}`}>
      {service?.images?.[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={service.images[0]}
          alt={service.serviceName || "Wedding service"}
          className="size-full object-cover"
        />
      ) : (
        <div className="grid size-full place-items-center text-ink-soft">
          <ImageOff className="size-5" />
        </div>
      )}
    </div>
  );
}

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const bookings = useApi<Booking[]>("/bookings/mine");
  const featured = useApi<Service[]>("/services?limit=3&sort=newest");

  const firstName = user?.name?.split(" ")[0] || "there";
  const bookingList = bookings.data ?? [];
  const featuredServices = featured.data ?? [];

  const pendingBookings = bookingList.filter((booking) => booking.status === "pending");
  const acceptedBookings = bookingList.filter((booking) => booking.status === "accepted");

  const today = localDateKey();

  const upcomingBookings = acceptedBookings
    .filter((booking) => booking.eventDate && String(booking.eventDate).slice(0, 10) >= today)
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());

  const nextEvent = upcomingBookings[0] ?? null;

  const recentBookings = [...bookingList]
    .sort(
      (a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime(),
    )
    .slice(0, 4);

  if (bookings.loading || featured.loading) {
    return (
      <div>
        <DashboardHeader
          title={`Welcome back, ${firstName}`}
          description="Your wedding plans, booking requests and a little inspiration for what comes next."
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </div>
        <Skeleton className="mt-6 h-24" />
        <Skeleton className="mt-6 h-72" />
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title={`Welcome back, ${firstName}`}
        description="Your wedding plans, booking requests and a little inspiration for what comes next."
        action={
          <Link href="/services" className={buttonClasses({ size: "sm" })}>
            Browse services <ArrowRight className="size-4" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarClock}
          label="Total requests"
          value={bookingList.length}
          hint="Requests you have sent"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={pendingBookings.length}
          tone="gold"
          hint="Waiting for a vendor reply"
        />
        <StatCard
          icon={CheckCircle2}
          label="Accepted"
          value={acceptedBookings.length}
          tone="sage"
          hint="Vendors said yes"
        />
        <StatCard
          icon={CalendarCheck}
          label="Upcoming"
          value={upcomingBookings.length}
          tone="ink"
          hint="Celebrations still ahead"
        />
      </div>

      {bookings.error && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          <span>{bookings.error}</span>
          <Button variant="outline" size="sm" onClick={bookings.reload}>
            Try again
          </Button>
        </div>
      )}

      {nextEvent && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-rose/25 bg-gradient-to-r from-rose-light via-white to-cream p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-rose-dark shadow-sm">
                <CalendarCheck className="size-6" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-dark">
                  Next celebration
                </p>
                <h2 className="mt-1 font-display text-2xl">
                  {nextEvent.service?.serviceName || "Your wedding service"}
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-rose" />
                    {formatDate(nextEvent.eventDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4 text-rose" />
                    {nextEvent.eventLocation}
                  </span>
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/customer/bookings"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              View booking <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      )}

      <Card className="mt-6">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">Recent booking requests</h2>
            <p className="text-sm text-ink-soft">The latest services you asked about.</p>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            My bookings
          </Link>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No booking requests yet"
              description="When you find a vendor you love, send a request and it will show up here."
              action={
                <Link href="/services" className={buttonClasses({ size: "sm" })}>
                  Find your first vendor
                </Link>
              }
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {recentBookings.map((booking) => (
                <li key={booking.id}>
                  <Link
                    href="/dashboard/customer/bookings"
                    className="flex items-center gap-3 rounded-xl border border-line bg-cream/40 p-3.5 transition hover:border-rose/40 hover:bg-white"
                  >
                    <ServiceThumb service={booking.service} className="size-16" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {booking.service?.serviceName || "Service removed"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft">
                        <CalendarDays className="size-3.5 text-rose" />
                        {formatDate(booking.eventDate)}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <StatusBadge status={booking.status} />
                        <span className="truncate text-[11px] text-ink-soft">
                          {booking.service?.category || "Booking"}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl">Find more vendors</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Freshly added services from approved wedding vendors.
            </p>
          </div>
          <Link
            href="/services"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            Browse all services <ArrowRight className="size-4" />
          </Link>
        </div>

        {featuredServices.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-white/60 px-6 py-10 text-center">
            <p className="font-display text-xl">More vendors are joining soon</p>
            <p className="mt-1 text-sm text-ink-soft">
              Browse the full directory to discover everyone available today.
            </p>
            <Link href="/services" className={buttonClasses({ size: "sm", className: "mt-4" })}>
              Explore services
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>
        )}

        {featured.error && (
          <p className="mt-3 text-sm text-ink-soft">
            Featured services are unavailable right now. Browse the full directory instead.
          </p>
        )}
      </section>
    </div>
  );
}
