"use client";

import {
  CircleDollarSign,
  Copy,
  Crown,
  Receipt,
  RefreshCw,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import StatCard from "@/components/ui/stat-card";
import StatusBadge from "@/components/ui/status-badge";
import Badge from "@/components/ui/badge";
import Avatar from "@/components/ui/avatar";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { formatDateTime } from "@/lib/utils";
import type { Transaction } from "@/types";

interface AdminTransaction extends Omit<Transaction, "sessionId"> {
  stripeSessionId?: string | null;
}

/** Show the full amount using the currency stored on the transaction. */
function formatAmount(amount: number | null | undefined, currency = "usd") {
  const value = Number(amount) || 0;
  const code = String(currency || "usd").toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${code}`;
  }
}

function shortId(value: string | null | undefined) {
  if (!value) return "—";
  if (value.length <= 14) return value;
  return `${value.slice(0, 8)}…${value.slice(-4)}`;
}

export default function AdminTransactionsPage() {
  const { data, loading, error, reload } = useApi<AdminTransaction[]>("/admin/transactions");
  const transactions = data ?? [];

  const successful = transactions.filter((transaction) => transaction.status === "success");
  const revenue = successful.reduce(
    (total, transaction) => total + (Number(transaction.amount) || 0),
    0,
  );
  const premiumPurchases = successful.filter(
    (transaction) => transaction.plan === "premium",
  ).length;

  async function copySessionId(value: string) {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      toast.success("Stripe session ID copied.");
    } catch {
      toast.error("Could not copy the session ID.");
    }
  }

  return (
    <div>
      <DashboardHeader
        title="Transactions"
        description="Every premium plan payment recorded by WedPlan, newest first."
        action={
          <Button variant="outline" size="sm" onClick={reload} disabled={loading}>
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} /> Refresh
          </Button>
        }
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-line bg-cream-dark/60 px-4 py-3.5 text-sm text-ink-soft">
        <Lock className="mt-0.5 size-4 shrink-0 text-ink" />
        <p>
          <strong className="text-ink">Read-only:</strong> payments are managed by Stripe. This page
          mirrors the payment records and does not allow editing or deleting them.
        </p>
      </div>

      {error ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      ) : null}

      {loading ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-28" />
            ))}
          </div>
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16" />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={CircleDollarSign}
              label="Successful revenue"
              value={formatAmount(revenue, "usd")}
              tone="gold"
              hint={`From ${successful.length} successful ${successful.length === 1 ? "payment" : "payments"}`}
            />
            <StatCard
              icon={Receipt}
              label="Transactions"
              value={transactions.length}
              tone="ink"
              hint="All payment attempts on record"
            />
            <StatCard
              icon={Crown}
              label="Premium purchases"
              value={premiumPurchases}
              tone="sage"
              hint="Successful premium plan payments"
            />
          </div>

          {error && transactions.length === 0 ? null : transactions.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={Receipt}
                title="No transactions yet"
                description="When a vendor upgrades to the premium plan, the payment will appear here."
              />
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-cream text-[11px] uppercase tracking-wider text-ink-soft">
                  <tr>
                    <th className="px-4 py-3 font-medium">Vendor</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Stripe session</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => {
                    const sessionId = transaction.stripeSessionId;

                    return (
                      <tr key={transaction.id} className="border-t border-line align-middle">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              src={transaction.vendor?.image}
                              name={transaction.vendor?.name}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {transaction.vendor?.businessName ||
                                  transaction.vendor?.name ||
                                  "Vendor"}
                              </p>
                              <p className="truncate text-xs text-ink-soft">
                                {transaction.vendor?.email || transaction.vendor?.name || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={transaction.plan === "premium" ? "gold" : "neutral"}
                            className="capitalize"
                          >
                            {transaction.plan || "free"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {formatAmount(transaction.amount, transaction.currency)}
                          <span className="ml-1 text-[10px] uppercase tracking-wide text-ink-soft">
                            {transaction.currency || "usd"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={transaction.status} />
                        </td>
                        <td className="px-4 py-3 text-xs text-ink-soft">
                          {formatDateTime(transaction.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <code
                              title={sessionId || undefined}
                              className="rounded-md bg-cream px-2 py-1 font-mono text-[11px] text-ink-soft"
                            >
                              {shortId(sessionId)}
                            </code>
                            {sessionId && (
                              <button
                                type="button"
                                onClick={() => copySessionId(sessionId)}
                                className="grid size-7 place-items-center rounded-md text-ink-soft transition hover:bg-cream-dark hover:text-ink"
                                aria-label="Copy Stripe session ID"
                                title="Copy Stripe session ID"
                              >
                                <Copy className="size-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
