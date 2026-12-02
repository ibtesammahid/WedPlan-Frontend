"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Edit3,
  MapPin,
  Send,
  ShieldCheck,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import RequireAuth from "@/components/auth-guard";
import { useAuth } from "@/components/providers";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import { Field, Input, Textarea } from "@/components/ui/input";
import PageLoader from "@/components/ui/page-loader";
import { api } from "@/lib/api";
import { STATUS_STYLES } from "@/lib/constants";
import { formatDate, formatPrice, titleCase } from "@/lib/utils";
import type { ApiResponse, Service, User } from "@/types";

interface BookingForm {
  eventDate: string;
  eventLocation: string;
  message: string;
}

type VendorWithBadge = User & { premium?: boolean };

function ServiceDetails() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { user } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  const [booking, setBooking] = useState<BookingForm>({
    eventDate: "",
    eventLocation: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    let active = true;

    // Defer the request so the loading state is not set synchronously in the effect.
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");

      api<ApiResponse<Service>>(`/services/${id}`)
        .then((result) => {
          if (active) {
            setService(result.data);
            setActiveImage(0);
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              (err instanceof Error ? err.message : "") || "Could not load this service.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingError("");

    if (!booking.eventDate || !booking.eventLocation.trim()) {
      setBookingError("Choose your event date and add the event location.");
      return;
    }

    if (!service) return;

    setSubmitting(true);
    try {
      await api("/bookings", {
        method: "POST",
        body: { ...booking, serviceId: service.id },
      });
      toast.success("Booking request sent! The vendor will respond soon.");
      setBooking({ eventDate: "", eventLocation: "", message: "" });
    } catch (err) {
      const message =
        (err instanceof Error ? err.message : "") ||
        "Could not send your booking request.";
      setBookingError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageLoader label="Loading service details…" />;

  if (error || !service) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={ShieldCheck}
          title="This service is not available"
          description={error || "It may have been removed or is awaiting approval."}
          action={
            <Link href="/services" className={buttonClasses({ variant: "outline" })}>
              Back to all services
            </Link>
          }
        />
      </div>
    );
  }

  if (!user) return <PageLoader label="Checking your session…" />;

  const vendor: Partial<VendorWithBadge> = service.vendor ?? {};
  const isOwner = String(service.vendorId) === user.id;
  const canBook = user.role === "customer" && !isOwner;
  const today = new Date().toISOString().split("T")[0];
  const images = service.images?.length ? service.images : [""];

  return (
    <main className="container-page py-8 sm:py-12">
      <Link href="/services" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-rose">
        <ArrowLeft className="size-4" /> Back to services
      </Link>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            {images[activeImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={images[activeImage]}
                alt={service.serviceName}
                className="h-[320px] w-full object-cover sm:h-[440px]"
              />
            ) : (
              <div className="grid h-[320px] place-items-center text-sm text-ink-soft sm:h-[440px]">
                No image available
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    index === activeImage ? "border-rose" : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  aria-label={`View image ${index + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="rose">{service.category}</Badge>
            {service.status !== "approved" && (
              <Badge className={STATUS_STYLES[service.status]}>{titleCase(service.status)}</Badge>
            )}
            {service.isActive === false && <Badge tone="neutral">Paused</Badge>}
          </div>

          <h1 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">{service.serviceName}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-soft">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-rose" /> {service.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="size-4 fill-gold text-gold" /> 4.9 (verified)
            </span>
          </div>

          <p className="mt-5 font-display text-4xl text-rose-dark">
            {formatPrice(service.price)}
            <span className="ml-2 font-sans text-xs font-normal text-ink-soft">starting price</span>
          </p>

          <div className="mt-5 rounded-xl bg-cream p-4">
            <div className="flex items-center gap-3">
              <Avatar src={vendor.image} name={vendor.businessName || vendor.name} size="lg" />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate font-medium">
                  {vendor.businessName || vendor.name || "WedPlan Vendor"}
                  {vendor.premium && <BadgeCheck className="size-4 shrink-0 text-rose" />}
                </p>
                <p className="text-xs text-ink-soft">Vendor · {vendor.name}</p>
                {vendor.premium && <Badge tone="gold" className="mt-1">Premium vendor</Badge>}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-xs text-ink-soft">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-sage" /> Reviewed and approved by WedPlan
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-sage" /> Booking requests are free to send
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <h2 className="font-display text-2xl">About this service</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
            {service.description}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["Category", service.category],
              ["Location", service.location],
              ["Listed", formatDate(service.createdAt)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-white p-4">
                <p className="text-[11px] uppercase tracking-wider text-ink-soft">{label}</p>
                <p className="mt-1 text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>

          {isOwner && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose/20 bg-rose-light/50 p-5">
              <div>
                <p className="font-medium">This is your listing</p>
                <p className="text-sm text-ink-soft">Manage availability and details from your dashboard.</p>
              </div>
              <Link
                href={`/dashboard/vendor/services/${service.id}/edit`}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <Edit3 className="size-4" /> Edit service
              </Link>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-2xl">Request this vendor</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Send your event details. The vendor will accept or decline from their dashboard.
            </p>

            {canBook ? (
              <form onSubmit={submitBooking} className="mt-5 space-y-4">
                <Field label="Event date" htmlFor="eventDate" required>
                  <Input
                    id="eventDate"
                    type="date"
                    min={today}
                    value={booking.eventDate}
                    onChange={(event) =>
                      setBooking((current) => ({ ...current, eventDate: event.target.value }))
                    }
                  />
                </Field>

                <Field label="Event location" htmlFor="eventLocation" required>
                  <Input
                    id="eventLocation"
                    placeholder="Venue name and city"
                    value={booking.eventLocation}
                    onChange={(event) =>
                      setBooking((current) => ({ ...current, eventLocation: event.target.value }))
                    }
                  />
                </Field>

                <Field label="Additional message" htmlFor="message" hint="Share your vision, guest count or any questions.">
                  <Textarea
                    id="message"
                    placeholder="Tell the vendor a little about your day…"
                    value={booking.message}
                    onChange={(event) =>
                      setBooking((current) => ({ ...current, message: event.target.value }))
                    }
                  />
                </Field>

                {bookingError && (
                  <p className="rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
                    {bookingError}
                  </p>
                )}

                <Button type="submit" className="w-full" loading={submitting}>
                  Send booking request <Send className="size-4" />
                </Button>

                <p className="text-center text-[11px] leading-relaxed text-ink-soft">
                  You can cancel a pending request at any time from My Bookings.
                </p>
              </form>
            ) : (
              <div className="mt-5 rounded-xl bg-cream p-4 text-sm text-ink-soft">
                {isOwner
                  ? "You cannot book your own service. Couples will see this booking form."
                  : user.role === "vendor"
                    ? "Only couple accounts can send booking requests. Vendors manage the requests they receive."
                    : user.role === "admin"
                      ? "Admins review the platform and cannot submit customer booking requests."
                      : "Sign in as a couple to request this vendor."}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-cream px-4 py-3 text-xs text-ink-soft">
            <CalendarDays className="size-4 text-rose" />
            Most vendors reply within 2–3 days.
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ServiceDetailsPage() {
  return (
    <RequireAuth>
      <ServiceDetails />
    </RequireAuth>
  );
}
