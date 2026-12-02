"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Search,
  Unlock,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import DashboardHeader from "@/components/dashboard-header";
import Badge from "@/components/ui/badge";
import Avatar from "@/components/ui/avatar";
import Button from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import Modal from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ApiResponse, Role, User } from "@/types";

type RoleFilter = "" | Role;

interface ListPagination {
  page: number;
  pages: number;
  total: number;
  limit?: number;
}

interface UserListResponse {
  data?: User[];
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

const roleOptions: { value: RoleFilter; label: string }[] = [
  { value: "", label: "All roles" },
  { value: "customer", label: "Customers" },
  { value: "vendor", label: "Vendors" },
  { value: "admin", label: "Admins" },
];

const roleTones: Record<Role, "ink" | "rose" | "sage"> = {
  admin: "ink",
  vendor: "rose",
  customer: "sage",
};

function Pagination({ page, pages, total, loading, onChange }: PaginationProps) {
  const totalPages = Math.max(1, pages || 1);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-ink-soft">
        Page {page} of {totalPages} · {total} {total === 1 ? "user" : "users"}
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

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState<RoleFilter>("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<ListPagination>({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  const [blockTarget, setBlockTarget] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  // Wait until typing stops before fetching again.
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

    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (role) params.set("role", role);

    api(`/admin/users?${params.toString()}`)
      .then((raw) => {
        if (!active) return;
        const result = raw as UserListResponse;
        setUsers(result.data ?? []);
        setPagination(result.pagination ?? { page, limit: 10, total: 0, pages: 1 });
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load users.");
        setUsers([]);
        setPagination({ page: 1, pages: 1, total: 0 });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, role, page, version]);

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
    setRole("");
    setPage(1);
  }

  async function confirmBlockChange() {
    if (!blockTarget) return;

    setSaving(true);
    const nextBlocked = !blockTarget.isBlocked;

    try {
      const result = (await api(`/admin/users/${blockTarget.id}/block`, {
        method: "PATCH",
        body: { isBlocked: nextBlocked },
      })) as ApiResponse<unknown>;
      toast.success(result.message || (nextBlocked ? "User blocked." : "User unblocked."));
      setBlockTarget(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update this user.");
    } finally {
      setSaving(false);
    }
  }

  const hasFilters = Boolean(debouncedSearch || role);

  return (
    <div>
      <DashboardHeader
        title="Manage users"
        description="Search customer, vendor and admin accounts. Blocking an account removes its protected access while keeping its data."
      />

      <div className="mb-5 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[1fr_12rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
          <Input
            className="pl-10"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search users"
          />
        </div>
        <Select
          value={role}
          onChange={(event) => {
            beginLoad();
            setRole(event.target.value as RoleFilter);
            setPage(1);
          }}
          aria-label="Filter by role"
        >
          {roleOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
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
            <Skeleton key={index} className="h-16" />
          ))}
        </div>
      ) : error && users.length === 0 ? null : users.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : Users}
          title={hasFilters ? "No users match your search" : "No users yet"}
          description={
            hasFilters
              ? "Try a different name, email or role to find the account you need."
              : "Customer and vendor accounts will appear here once people sign up."
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : (
              <Link
                href="/dashboard/admin"
                className="inline-flex h-9 items-center rounded-full border border-line px-4 text-xs font-medium hover:border-rose hover:text-rose"
              >
                Back to overview
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="bg-cream text-[11px] uppercase tracking-wider text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = currentUser?.id === user.id;
                  const isAdmin = user.role === "admin";

                  return (
                    <tr key={user.id} className="border-t border-line align-middle">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar src={user.image} name={user.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {user.name || "Unnamed user"}
                              {isSelf && (
                                <span className="ml-1.5 text-[11px] font-normal text-ink-soft">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-ink-soft">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={roleTones[user.role] ?? "neutral"} className="capitalize">
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {user.role === "vendor" ? (
                          user.subscriptionPlan === "premium" ? (
                            <div>
                              <Badge tone="gold">Premium</Badge>
                              {user.subscriptionExpiresAt && (
                                <p className="mt-1 text-[11px] text-ink-soft">
                                  until {formatDate(user.subscriptionExpiresAt)}
                                </p>
                              )}
                            </div>
                          ) : (
                            <Badge tone="neutral">Free</Badge>
                          )
                        ) : (
                          <span className="text-xs text-ink-soft">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink-soft">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        {user.isBlocked ? (
                          <Badge tone="rose">
                            <Ban className="size-3" /> Blocked
                          </Badge>
                        ) : (
                          <Badge tone="sage">Active</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isAdmin ? (
                          <span className="text-xs text-ink-soft">Protected</span>
                        ) : (
                          <Button
                            variant={user.isBlocked ? "outline" : "soft"}
                            size="sm"
                            disabled={isSelf}
                            title={isSelf ? "You cannot block your own account." : undefined}
                            onClick={() => setBlockTarget(user)}
                          >
                            {user.isBlocked ? (
                              <>
                                <Unlock className="size-3.5" /> Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="size-3.5" /> Block
                              </>
                            )}
                          </Button>
                        )}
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
        open={Boolean(blockTarget)}
        onClose={() => {
          if (!saving) setBlockTarget(null);
        }}
        title={blockTarget?.isBlocked ? "Unblock this user?" : "Block this user?"}
        description={
          blockTarget?.isBlocked
            ? "They will be able to sign in and use the platform again right away."
            : "Blocked users lose access to protected areas such as their dashboard and bookings. Their listings and history are kept, and you can unblock them later."
        }
        footer={
          <>
            <Button variant="ghost" disabled={saving} onClick={() => setBlockTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={blockTarget?.isBlocked ? "primary" : "danger"}
              loading={saving}
              onClick={confirmBlockChange}
            >
              {blockTarget?.isBlocked ? "Unblock user" : "Block user"}
            </Button>
          </>
        }
      >
        {blockTarget && (
          <div className="flex items-center gap-3 rounded-xl border border-line bg-white p-4">
            <Avatar src={blockTarget.image} name={blockTarget.name} />
            <div className="min-w-0">
              <p className="truncate font-medium">{blockTarget.name || "Unnamed user"}</p>
              <p className="truncate text-xs text-ink-soft">{blockTarget.email}</p>
              <div className="mt-1 flex gap-1.5">
                <Badge tone={roleTones[blockTarget.role] ?? "neutral"} className="capitalize">
                  {blockTarget.role}
                </Badge>
                {blockTarget.isBlocked && (
                  <Badge tone="rose">
                    <UserX className="size-3" /> Blocked
                  </Badge>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
