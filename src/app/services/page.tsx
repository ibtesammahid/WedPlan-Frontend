"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FilterX, Search, SlidersHorizontal } from "lucide-react";
import ServiceCard from "@/components/service-card";
import EmptyState from "@/components/ui/empty-state";
import Button from "@/components/ui/button";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Input, Select, Label } from "@/components/ui/input";
import { api } from "@/lib/api";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import type { ApiListResponse, Service } from "@/types";

interface ServiceFilters {
  search: string;
  category: string;
  location: string;
  sort: string;
}

function BrowseContent() {
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<ServiceFilters>({
    search: "",
    category: searchParams.get("category") || "",
    location: "",
    sort: "newest",
  });
  const [services, setServices] = useState<Service[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const update = (field: keyof ServiceFilters, value: string) =>
    setFilters((current) => ({ ...current, [field]: value }));

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams({ sort: filters.sort, limit: "30" });
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.category) params.set("category", filters.category);
    if (filters.location.trim()) params.set("location", filters.location.trim());

    try {
      const result = await api<ApiListResponse<Service>>(`/services?${params.toString()}`);
      setServices(result.data ?? []);
      setTotal(result.pagination?.total ?? 0);
    } catch (err) {
      setError(
        (err instanceof Error ? err.message : "") || "Could not load wedding services.",
      );
      setServices([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const hasFilters = useMemo(
    () => Boolean(filters.search || filters.category || filters.location || filters.sort !== "newest"),
    [filters],
  );

  function resetFilters() {
    setFilters({ search: "", category: "", location: "", sort: "newest" });
  }

  return (
    <main className="container-page py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">Browse services</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Find your perfect wedding team</h1>
        <p className="mt-3 text-ink-soft">
          Explore approved services from trusted vendors. Search by name, filter by category and
          location, and sort by price.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <SlidersHorizontal className="size-4 text-rose" /> Search & filter
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="search">Search by name</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
              <Input
                id="search"
                className="pl-10"
                placeholder="e.g. photography"
                value={filters.search}
                onChange={(event) => update("search", event.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select
              id="category"
              value={filters.category}
              onChange={(event) => update("category", event.target.value)}
            >
              <option value="">All categories</option>
              {SERVICE_CATEGORIES.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="e.g. Dhaka"
              value={filters.location}
              onChange={(event) => update("location", event.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="sort">Sort by price</Label>
            <Select id="sort" value={filters.sort} onChange={(event) => update("sort", event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </Select>
          </div>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-dark hover:underline"
          >
            <FilterX className="size-3.5" /> Clear all filters
          </button>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-ink-soft">
          {loading ? "Finding services…" : `${total} service${total === 1 ? "" : "s"} found`}
        </p>
      </div>

      {error ? (
        <EmptyState
          icon={Search}
          title="We could not load services"
          description={error}
          className="mt-6"
          action={<Button onClick={load}>Try again</Button>}
        />
      ) : loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No services match those filters"
          description="Try a different category, location or search term — your perfect vendor might be one click away."
          className="mt-6"
          action={<Button onClick={resetFilters}>Clear filters</Button>}
        />
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function BrowseServicesPage() {
  return (
    <Suspense fallback={<div className="container-page py-16 text-sm text-ink-soft">Loading services…</div>}>
      <BrowseContent />
    </Suspense>
  );
}
