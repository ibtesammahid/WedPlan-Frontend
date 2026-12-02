"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarHeart,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import ServiceCard from "@/components/service-card";
import { CardSkeleton } from "@/components/ui/skeleton";
import Icon from "@/components/ui/icon";
import { buttonClasses } from "@/components/ui/button";
import { api } from "@/lib/api";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import type { ApiListResponse, Service } from "@/types";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const benefits = [
  {
    icon: ShieldCheck,
    title: "Verified vendors only",
    text: "Every listing is reviewed by our team before it reaches couples, so you can book with confidence.",
  },
  {
    icon: Sparkles,
    title: "Curated, not crowded",
    text: "Quality over quantity. We highlight vendors who care about the details as much as you do.",
  },
  {
    icon: HeartHandshake,
    title: "One calm workspace",
    text: "Requests, statuses and vendor conversations live together — no more scattered spreadsheets.",
  },
  {
    icon: Clock,
    title: "Save weeks of planning",
    text: "Compare packages, prices and locations in minutes instead of weeks of back-and-forth emails.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    text: "Join as a couple or a vendor in under a minute.",
    icon: CalendarHeart,
  },
  {
    number: "02",
    title: "Discover the right fit",
    text: "Search by category, location and budget, then explore full service details.",
    icon: Search,
  },
  {
    number: "03",
    title: "Send a booking request",
    text: "Share your date and vision. Vendors accept or decline from their dashboard.",
    icon: CheckCircle2,
  },
];

const testimonials = [
  {
    quote:
      "We found our photographer and florist in one evening. Everything stayed organised in one dashboard, which made the last month feel calm.",
    name: "Nadia & Reza",
    detail: "Married in Dhaka",
  },
  {
    quote:
      "As a vendor, the booking dashboard is exactly what I needed. Clear requests, simple accept/reject, no messy email threads.",
    name: "Ayesha Rahman",
    detail: "Lumina Weddings",
  },
  {
    quote:
      "The premium plan paid for itself. Unlimited listings and the badge helped couples trust us from the first click.",
    name: "Daniel Cruz",
    detail: "Everly Events",
  },
];

export default function HomePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api<ApiListResponse<Service>>("/services?limit=6&sort=newest")
      .then((result) => {
        if (active) setServices(result.data ?? []);
      })
      .catch(() => {
        if (active) setServices([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      {/* ── Hero ───────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-rose-light blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-sage-light blur-3xl" />

        <div className="container-page relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.p
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-rose/20 bg-white/80 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-rose-dark"
            >
              <Sparkles className="size-3.5" /> Wedding planning, simplified
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="mt-6 max-w-xl text-balance font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl"
            >
              The day you dream of,
              <span className="block italic text-rose">planned with ease.</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="mt-6 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
              Discover trusted wedding vendors, compare packages and send booking requests — all
              in one beautiful, calm workspace built for couples and the people who make the day
              happen.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/services" className={buttonClasses({ size: "lg" })}>
                Explore Wedding Services <ArrowRight className="size-4" />
              </Link>
              <Link href="/sign-up" className={buttonClasses({ variant: "outline", size: "lg" })}>
                Join as a vendor
              </Link>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div>
                <p className="font-display text-3xl">500+</p>
                <p className="text-xs uppercase tracking-wider text-ink-soft">happy couples</p>
              </div>
              <div className="h-10 w-px bg-line" />
              <div>
                <p className="font-display text-3xl">120+</p>
                <p className="text-xs uppercase tracking-wider text-ink-soft">curated vendors</p>
              </div>
              <div className="h-10 w-px bg-line" />
              <div>
                <p className="flex items-center gap-1 font-display text-3xl">
                  4.9 <Star className="size-4 fill-gold text-gold" />
                </p>
                <p className="text-xs uppercase tracking-wider text-ink-soft">average rating</p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="overflow-hidden rounded-[2rem] border border-white shadow-[0_30px_80px_-40px_rgba(44,36,48,0.5)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80"
                alt="A newly married couple celebrating outdoors"
                className="h-[420px] w-full object-cover sm:h-[500px]"
              />
            </div>

            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border border-line bg-cream/95 px-4 py-3 shadow-lg backdrop-blur sm:left-6">
              <span className="grid size-10 place-items-center rounded-full bg-sage-light text-sage">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Vendors you can trust</p>
                <p className="text-xs text-ink-soft">Every service reviewed by WedPlan</p>
              </div>
            </div>

            <div className="absolute -right-2 top-6 hidden rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur sm:block">
              <p className="text-xs text-ink-soft">This month</p>
              <p className="font-display text-2xl">38 bookings</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────── */}
      <section className="container-page py-14 sm:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">Find your team</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Every detail, one place</h2>
          <p className="mt-3 text-ink-soft">
            Browse the services that make a wedding feel like you — from the first photograph to
            the last dance.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SERVICE_CATEGORIES.map((category) => (
            <motion.div key={category.name} variants={fadeUp}>
              <Link
                href={`/services?category=${encodeURIComponent(category.name)}`}
                className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-rose/40 hover:shadow-md"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-rose-light text-rose-dark transition group-hover:bg-rose group-hover:text-white">
                  <Icon name={category.icon} className="size-6" />
                </span>
                <div>
                  <h3 className="font-display text-xl">{category.short}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{category.description}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-rose">
                    Explore <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Featured services ──────────────────────────── */}
      <section className="border-y border-line bg-white/50 py-14 sm:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">Handpicked</p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl">Featured wedding services</h2>
              <p className="mt-3 max-w-xl text-ink-soft">
                A small selection of approved vendors our couples are loving right now.
              </p>
            </motion.div>
            <Link href="/services" className={buttonClasses({ variant: "outline", size: "sm" })}>
              View all services <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, index) => <CardSkeleton key={index} />)
              : services.map((service, index) => (
                  <ServiceCard key={service.id} service={service} index={index} />
                ))}
          </div>

          {!loading && services.length === 0 && (
            <p className="mt-10 rounded-2xl border border-dashed border-line bg-white/70 px-6 py-10 text-center text-sm text-ink-soft">
              Featured services will appear here once vendors publish their first listings.
            </p>
          )}
        </div>
      </section>

      {/* ── Why WedPlan ────────────────────────────────── */}
      <section className="container-page py-16 sm:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">Why WedPlan</p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">A calmer way to plan</h2>
            <p className="mt-4 max-w-md leading-relaxed text-ink-soft">
              We built WedPlan for couples who want beautiful choices without the noise — and for
              vendors who want to be found by the right people.
            </p>
            <div className="mt-8 overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80"
                alt="Elegant wedding reception table"
                className="h-64 w-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid gap-5 sm:grid-cols-2"
          >
            {benefits.map((benefit) => (
              <motion.div
                key={benefit.title}
                variants={fadeUp}
                className="rounded-2xl border border-line bg-white p-6"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-sage-light text-sage">
                  <benefit.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-xl">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{benefit.text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────── */}
      <section className="border-y border-line bg-white/50 py-16 sm:py-20">
        <div className="container-page">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">How it works</p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">From idea to “I do”</h2>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
                className="relative rounded-2xl border border-line bg-cream p-7"
              >
                <span className="font-display text-4xl text-rose/30">{step.number}</span>
                <span className="absolute right-6 top-6 grid size-10 place-items-center rounded-full bg-white text-rose-dark shadow-sm">
                  <step.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-2xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────── */}
      <section className="container-page py-16 sm:py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">Kind words</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Loved by couples & vendors</h2>
        </motion.div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.figure
              key={testimonial.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex h-full flex-col rounded-2xl border border-line bg-white p-6"
            >
              <Quote className="size-7 text-rose/40" />
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-5 border-t border-line pt-4">
                <p className="text-sm font-semibold">{testimonial.name}</p>
                <p className="text-xs text-ink-soft">{testimonial.detail}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────── */}
      <section className="container-page pb-16 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-center text-cream sm:px-12 sm:py-16"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 size-56 rounded-full bg-rose/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-16 size-56 rounded-full bg-sage/20 blur-3xl" />
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-light/80">
            Your day deserves this
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-balance font-display text-4xl leading-tight sm:text-5xl">
            Start planning something beautiful.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream/70">
            Join WedPlan free, browse trusted vendors and send your first booking request today.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/sign-up" className={buttonClasses({ variant: "rose", size: "lg" })}>
              Create your free account
            </Link>
            <Link
              href="/services"
              className={buttonClasses({
                variant: "outline",
                size: "lg",
                className: "border-cream/30 bg-transparent text-cream hover:border-cream hover:text-cream",
              })}
            >
              Browse services
            </Link>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
