"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  CircleDollarSign,
  Clock,
  Heart,
  ImageOff,
  Receipt,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import DashboardHeader from "@/components/dashboard-header";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import Badge from "@/components/ui/badge";
import Avatar from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import type { Service, Transaction } from "@/types";

interface AdminStats {
  totalUsers?: number;
  totalVendors?: number;
  totalCustomers?: number;
  totalServices?: number;
  pendingServices?: number;
  totalTransactions?: number;
  totalRevenue?: number;
}

interface AdminTransaction extends Omit<Transaction, "sessionId"> {
  stripeSessionId?: string | null;
}

interface QuickLink {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

/** Revenue can include cents, so show the full USD amount. */
function formatUsd(value: number | null | undefined) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value) || 0);
}

const quickLinks: QuickLink[] = [
  {
    href: "/dashboard/admin/users",
    label: "Manage users",
    description: "Search accounts, review roles and block abusive users.",
    icon: Users,
  },
  {
    href: "/dashboard/admin/services",
    label: "Manage services",
    description: "Approve new listings, request changes or remove services.",
    icon: Sparkles,
  },
  {
    href: "/dashboard/admin/transactions",
    label: "Transactions",
    description: "A read-only history of premium plan payments.",
    icon: Receipt,
  },
];

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const stats = useApi<AdminStats>("/admin/stats");
  const pendingServices = useApi<Service[]>("/admin/services?status=pending&limit=5");
  const transactions = useApi<AdminTransaction[]>("/admin/transactions");

  const numbers = stats.data ?? {};
  const pending = pendingServices.data ?? [];
  const transactionList = transactions.data ?? [];
  const recentTransactions = transactionList.slice(0, 4);
  const loading = stats.loading || pendingServices.loading || transactions.loading;
  const error = stats.error || pendingServices.error || transactions.error;
  const firstName = user?.name?.split(" ")[0] || "admin";

  return (
    <div>
      <DashboardHeader
        title="Platform overview"
        description={`Welcome back, ${firstName}. Here is how WedPlan is doing today.`}
        action={
          <Link href="/dashboard/admin/services" className={buttonClasses({ size: "sm" })}>
            Review approvals <ArrowRight className="size-4" />
          </Link>
        }
      />

      {error ? (
        <p className="mb-5 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          {error}
        </p>
      ) : null}

      {loading ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-28" />
            ))}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={Users}
              label="Total users"
              value={numbers.totalUsers ?? 0}
              hint="Everyone with a WedPlan account"
            />
            <StatCard
              icon={Store}
              label="Vendors"
              value={numbers.totalVendors ?? 0}
              tone="sage"
              hint="Businesses offering services"
            />
            <StatCard
              icon={Heart}
              label="Customers"
              value={numbers.totalCustomers ?? 0}
              tone="rose"
              hint="Couples planning a celebration"
            />
            <StatCard
              icon={Sparkles}
              label="Services"
              value={numbers.totalServices ?? 0}
              tone="gold"
              hint="Listings across every category"
            />
            <StatCard
              icon={Clock}
              label="Pending approvals"
              value={numbers.pendingServices ?? 0}
              tone="gold"
              hint="Waiting for an admin review"
            />
            <StatCard
              icon={Receipt}
              label="Transactions"
              value={numbers.totalTransactions ?? 0}
              tone="ink"
              hint="Premium plan payment records"
            />
            <StatCard
              icon={CircleDollarSign}
              label="Premium revenue"
              value={formatUsd(numbers.totalRevenue)}
              tone="gold"
              hint="Successful payments, in USD"
            />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-2xl border border-line bg-white p-4 transition hover:border-rose hover:shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-rose-light text-rose-dark">
                    <link.icon className="size-4" />
                  </span>
                  <span className="text-sm font-medium">{link.label}</span>
                  <ArrowRight className="ml-auto size-4 text-ink-soft transition group-hover:text-rose" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{link.description}</p>
              </Link>
            ))}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">Pending approvals</h2>
                  <p className="text-sm text-ink-soft">Newest listings waiting for a decision.</p>
                </div>
                <Link
                  href="/dashboard/admin/services"
                  className={buttonClasses({ variant: "outline", size: "sm" })}
                >
                  Manage all
                </Link>
              </CardHeader>
              <CardContent>
                {pendingServices.error ? (
                  <p className="rounded-xl bg-cream p-4 text-sm text-ink-soft">
                    Pending services could not be loaded. Please refresh the page.
                  </p>
                ) : pending.length === 0 ? (
                  <EmptyState
                    icon={ShieldCheck}
                    title="No pending approvals"
                    description="Every service has been reviewed. New submissions will appear here."
                  />
                ) : (
                  <ul className="space-y-3">
                    {pending.map((service) => (
                      <li
                        key={service.id}
                        className="flex flex-col gap-3 rounded-xl border border-line bg-cream/50 p-3 sm:flex-row sm:items-center"
                      >
                        <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-cream-dark sm:h-16 sm:w-24">
                          {service.images?.[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={service.images[0]}
                              alt={service.serviceName}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="grid size-full place-items-center text-ink-soft">
                              <ImageOff className="size-4" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{service.serviceName}</p>
                          <p className="truncate text-xs text-ink-soft">
                            {service.vendor?.businessName || service.vendor?.name || "Vendor"}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <Badge tone="rose">{service.category}</Badge>
                            <span className="text-xs font-medium">{formatPrice(service.price)}</span>
                            <span className="text-xs text-ink-soft">· {formatDate(service.createdAt)}</span>
                          </div>
                        </div>

                        <Link
                          href="/dashboard/admin/services"
                          className={buttonClasses({ variant: "soft", size: "sm", className: "shrink-0" })}
                        >
                          Review
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">Recent transactions</h2>
                  <p className="text-sm text-ink-soft">The latest premium payments.</p>
                </div>
                <Link
                  href="/dashboard/admin/transactions"
                  className={buttonClasses({ variant: "ghost", size: "sm" })}
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent>
                {transactions.error ? (
                  <p className="rounded-xl bg-cream p-4 text-sm text-ink-soft">
                    Transactions could not be loaded. Please refresh the page.
                  </p>
                ) : recentTransactions.length === 0 ? (
                  <p className="rounded-xl bg-cream p-4 text-sm text-ink-soft">
                    No transactions yet. Premium purchases will appear here as soon as a vendor
                    upgrades.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {recentTransactions.map((transaction) => (
                      <li
                        key={transaction.id}
                        className="flex items-center gap-3 rounded-xl border border-line bg-cream/50 p-3"
                      >
                        <Avatar
                          src={transaction.vendor?.image}
                          name={transaction.vendor?.name}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {transaction.vendor?.businessName || transaction.vendor?.name || "Vendor"}
                          </p>
                          <p className="text-xs capitalize text-ink-soft">
                            {transaction.plan} plan · {formatDateTime(transaction.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{formatUsd(transaction.amount)}</p>
                          <StatusBadge status={transaction.status} className="mt-1" />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
