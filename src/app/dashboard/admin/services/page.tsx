"use client";

import { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleX,
  ImageOff,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import StatusBadge from "@/components/ui/status-badge";
import Badge from "@/components/ui/badge";
import Avatar from "@/components/ui/avatar";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Modal from "@/components/ui/modal";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import type { ApiResponse, Service, ServiceStatus } from "@/types";

type StatusFilter = "" | ServiceStatus;

interface ListPagination {
  page: number;
  pages: number;
  total: number;
  limit?: number;
}

interface ServiceListResponse {
  data?: Service[];
  message?: string;
  pagination?: ListPagination;
}

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  loading: boolean;
  onChange: (page: number) => void;
}

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function Pagination({ page, pages, total, loading, onChange }: PaginationProps) {
  const totalPages = Math.max(1, pages || 1);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-ink-soft">
        Page {page} of {totalPages} · {total} {total === 1 ? "service" : "services"}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={loading || page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft className="size-4" /> Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={loading || page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export default function AdminServicesPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const [services, setServices] = useState<Service[]>([]);
  const [pagination, setPagination] = useState<ListPagination>({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [busyId, setBusyId] = useState("");

  const [rejectTarget, setRejectTarget] = useState<Service | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce the search box so we do not fire a request per keystroke.
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === debouncedSearch) return;

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
      setLoading(true);
      setError("");
    }, 350);

    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    let active = true;
    let changingPage = false;

    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (status) params.set("status", status);
    if (category) params.set("category", category);

    api(`/admin/services?${params.toString()}`)
      .then((raw) => {
        if (!active) return;

        const result = raw as ServiceListResponse;
        const nextServices = result.data ?? [];
        const nextPagination: ListPagination = result.pagination ?? {
          page,
          limit: 10,
          total: 0,
          pages: 1,
        };

        setServices(nextServices);
        setPagination(nextPagination);

        // Deleting the last item on a page can leave us past the end.
        if (nextServices.length === 0 && page > 1) {
          const targetPage = Math.max(1, nextPagination.pages ?? 1);
          if (targetPage !== page) {
            changingPage = true;
            setPage(targetPage);
            setLoading(true);
          }
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load services.");
        setServices([]);
        setPagination({ page: 1, pages: 1, total: 0 });
      })
      .finally(() => {
        if (active && !changingPage) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, status, category, page, version]);

  function beginLoad() {
    setLoading(true);
    setError("");
  }

  function reload() {
    beginLoad();
    setVersion((value) => value + 1);
  }

  function changePage(nextPage: number) {
    beginLoad();
    setPage(nextPage);
  }

  function resetFilters() {
    beginLoad();
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setCategory("");
    setPage(1);
  }

  async function changeStatus(service: Service, nextStatus: ServiceStatus) {
    setBusyId(service.id);
    try {
      const result = (await api(`/admin/services/${service.id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      })) as ApiResponse<unknown>;
      toast.success(result.message || `Service ${nextStatus}.`);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this service.");
    } finally {
      setBusyId("");
    }
  }

  async function confirmReject() {
    if (!rejectTarget) return;

    const reason = rejectReason.trim();
    if (!reason) {
      setRejectError("Please add a short reason so the vendor knows what to fix.");
      return;
    }

    setRejectError("");
    setRejecting(true);
    setBusyId(rejectTarget.id);

    try {
      const result = (await api(`/admin/services/${rejectTarget.id}/status`, {
        method: "PATCH",
        body: { status: "rejected", rejectionReason: reason },
      })) as ApiResponse<unknown>;
      toast.success(result.message || "Service rejected.");
      setRejectTarget(null);
      setRejectReason("");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not reject this service.");
    } finally {
      setRejecting(false);
      setBusyId("");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      const result = (await api(`/admin/services/${deleteTarget.id}`, {
        method: "DELETE",
      })) as ApiResponse<unknown>;
      toast.success(result.message || "Service deleted.");
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete this service.");
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = Boolean(debouncedSearch || status || category);

  return (
    <div>
      <DashboardHeader
        title="Manage services"
        description="Review vendor listings, approve what belongs on WedPlan and send clear notes when something needs changes."
      />

      <div className="mb-5 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_16rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
          <Input
            className="pl-10"
            placeholder="Search by service name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search services"
          />
        </div>
        <Select
          value={status}
          onChange={(event) => {
            beginLoad();
            setStatus(event.target.value as StatusFilter);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select
          value={category}
          onChange={(event) => {
            beginLoad();
            setCategory(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {SERVICE_CATEGORIES.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </Select>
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
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20" />
          ))}
        </div>
      ) : error && services.length === 0 ? null : services.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : Sparkles}
          title={hasFilters ? "No services match these filters" : "No services yet"}
          description={
            hasFilters
              ? "Try a different name, status or category to find the listing."
              : "Vendor listings will appear here as soon as they are submitted."
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="bg-cream text-[11px] uppercase tracking-wider text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Vendor</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Visibility</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => {
                  const busy = busyId === service.id;

                  return (
                    <tr key={service.id} className="border-t border-line align-top">
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-3">
                          <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-cream-dark">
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
                          <div className="min-w-0 max-w-64">
                            <p className="truncate font-medium">{service.serviceName}</p>
                            <p className="truncate text-xs text-ink-soft">{service.location}</p>
                            {service.status === "rejected" && service.rejectionReason && (
                              <p className="mt-1.5 rounded-lg bg-rose-light px-2 py-1 text-[11px] leading-snug text-rose-dark">
                                <strong>Admin note:</strong> {service.rejectionReason}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar
                            src={service.vendor?.image}
                            name={service.vendor?.name}
                            size="sm"
                          />
                          <div className="min-w-0 max-w-40">
                            <p className="truncate text-xs font-medium">
                              {service.vendor?.businessName || service.vendor?.name || "Vendor"}
                            </p>
                            <p className="truncate text-[11px] text-ink-soft">
                              {service.vendor?.name || service.vendor?.email || ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="rose">{service.category}</Badge>
                      </td>
                      <td className="px-4 py-3 font-medium">{formatPrice(service.price)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={service.status} />
                      </td>
                      <td className="px-4 py-3">
                        {service.isActive ? (
                          <Badge tone="sage">Active</Badge>
                        ) : (
                          <Badge tone="neutral">Paused</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {busy && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-ink-soft">
                              <Loader2 className="size-3 animate-spin" /> Working
                            </span>
                          )}

                          {service.status !== "approved" && (
                            <Button
                              variant="soft"
                              size="sm"
                              disabled={busy}
                              onClick={() => changeStatus(service, "approved")}
                            >
                              <Check className="size-3.5" /> Approve
                            </Button>
                          )}

                          {service.status !== "rejected" && (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={busy}
                              onClick={() => {
                                setRejectTarget(service);
                                setRejectReason("");
                                setRejectError("");
                              }}
                            >
                              <CircleX className="size-3.5" /> Reject
                            </Button>
                          )}

                          {service.status !== "pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busy}
                              onClick={() => changeStatus(service, "pending")}
                            >
                              <RotateCcw className="size-3.5" /> Reset
                            </Button>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            className="text-rose-dark hover:bg-rose-light"
                            aria-label={`Delete ${service.serviceName}`}
                            onClick={() => setDeleteTarget(service)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagination.page ?? page}
            pages={pagination.pages ?? 1}
            total={pagination.total ?? 0}
            loading={loading}
            onChange={changePage}
          />
        </>
      )}

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => {
          if (!rejecting) {
            setRejectTarget(null);
            setRejectError("");
          }
        }}
        title="Reject this service?"
        description="The vendor will see your note on their listing and can update it before resubmitting."
        footer={
          <>
            <Button
              variant="ghost"
              disabled={rejecting}
              onClick={() => {
                setRejectTarget(null);
                setRejectError("");
              }}
            >
              Keep reviewing
            </Button>
            <Button
              variant="danger"
              loading={rejecting}
              onClick={confirmReject}
            >
              Reject service
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {rejectTarget && (
            <div className="rounded-xl border border-line bg-white p-4">
              <p className="font-medium">{rejectTarget.serviceName}</p>
              <p className="mt-1 text-xs text-ink-soft">
                {rejectTarget.vendor?.businessName || rejectTarget.vendor?.name || "Vendor"} ·{" "}
                {formatPrice(rejectTarget.price)}
              </p>
            </div>
          )}

          <div>
            <label htmlFor="rejection-reason" className="mb-1.5 block text-sm font-medium">
              Reason for rejection <span className="text-rose">*</span>
            </label>
            <Textarea
              id="rejection-reason"
              value={rejectReason}
              onChange={(event) => {
                setRejectReason(event.target.value);
                if (rejectError) setRejectError("");
              }}
              placeholder="e.g. Photos are missing and the description needs more detail."
            />
            {rejectError ? (
              <p className="mt-1.5 text-xs text-rose-dark">{rejectError}</p>
            ) : (
              <p className="mt-1.5 text-xs text-ink-soft">
                Keep it kind and specific so the vendor can fix the listing.
              </p>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete this service?"
        description="This removes the listing permanently. Existing bookings are not affected, but this cannot be undone."
        footer={
          <>
            <Button variant="ghost" disabled={deleting} onClick={() => setDeleteTarget(null)}>
              Keep service
            </Button>
            <Button variant="danger" loading={deleting} onClick={confirmDelete}>
              Delete service
            </Button>
          </>
        }
      >
        {deleteTarget && (
          <div className="rounded-xl border border-line bg-white p-4">
            <p className="font-medium">{deleteTarget.serviceName}</p>
            <p className="mt-1 text-xs text-ink-soft">
              {deleteTarget.vendor?.businessName || deleteTarget.vendor?.name || "Vendor"} ·{" "}
              {deleteTarget.category} · {formatPrice(deleteTarget.price)}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
