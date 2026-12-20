"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sprout,
  Wheat,
} from "lucide-react";

import { BatchCard } from "@/components/site/batch-card";
import { SiteShell } from "@/components/site/site-shell";
import { CardSkeleton, PageLoader } from "@/components/ui/page-loader";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import {
  api,
  CROP_CATEGORIES,
  cardClass,
  cn,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  type BatchListResponse,
} from "@/lib/client";

const SORT_OPTIONS = [
  { value: "latest", label: "Latest listed" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest", label: "Harvest Date: Soonest" },
];

const PAGE_LIMIT = 9;

function BatchesContent() {
  const router = useRouter();
  const pathname = usePathname() || "/batches";
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const district = searchParams.get("district") || "";
  const sort = searchParams.get("sort") || "latest";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [data, setData] = useState<BatchListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = useCallback(
    (changes: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(changes).forEach(([key, value]) => {
        const raw = value === undefined ? "" : String(value);
        const isDefault =
          raw === "" ||
          raw === "all" ||
          (key === "sort" && raw === "latest") ||
          (key === "page" && raw === "1");
        if (isDefault) next.delete(key);
        else next.set(key, raw);
      });
      const query = next.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounced search synced to the URL (server-side search).
  useEffect(() => {
    if (searchInput.trim() === search.trim()) return;
    const timer = setTimeout(() => {
      updateParams({ search: searchInput.trim(), page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (category) query.set("category", category);
    if (district) query.set("district", district);
    if (sort) query.set("sort", sort);
    query.set("page", String(page));
    query.set("limit", String(PAGE_LIMIT));

    api<BatchListResponse>(`/api/batches?${query.toString()}`)
      .then((response) => {
        if (!active) return;
        setData(response);
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message || "Could not load harvest batches.");
        setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, district, sort, page]);

  const hasFilters = Boolean(search || category || district || sort !== "latest");
  const resetFilters = () => {
    setSearchInput("");
    router.push(pathname, { scroll: false });
  };

  const batches = data?.batches || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, data?.totalPages || 1);

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    updateParams({ page: nextPage === 1 ? undefined : nextPage });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 220, behavior: "smooth" });
    }
  };

  return (
    <SiteShell>
      {/* Page header */}
      <section className="relative overflow-hidden border-b border-ink/10 bg-white/50">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 right-[-10%] size-96 rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.18),transparent_66%)] blur-2xl" />
          <div className="absolute -bottom-32 left-[-8%] size-80 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.14),transparent_66%)] blur-2xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand/5 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">
            <Wheat className="size-3.5" /> Harvest Batches
          </span>
          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
                Browse open harvest batches
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft sm:text-base">
                Search by crop or batch title, filter by category and district,
                and sort by price or the soonest harvest. Every batch is posted
                by an admin-verified operator.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <Sprout className="size-4 text-brand" />
              {loading
                ? "Loading harvests..."
                : `${total} open ${total === 1 ? "batch" : "batches"} found`}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter bar */}
        <div className={cn(cardClass, "p-4 sm:p-5")}>
          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto] lg:items-end">
            <div>
              <label htmlFor="batch-search" className={labelClass}>
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft/60" />
                <input
                  id="batch-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search batch title or crop name..."
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="batch-category" className={labelClass}>
                Category
              </label>
              <select
                id="batch-category"
                value={category}
                onChange={(event) =>
                  updateParams({ category: event.target.value || undefined, page: 1 })
                }
                className={inputClass}
              >
                <option value="">All categories</option>
                {CROP_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="batch-district" className={labelClass}>
                District
              </label>
              <select
                id="batch-district"
                value={district}
                onChange={(event) =>
                  updateParams({ district: event.target.value || undefined, page: 1 })
                }
                className={inputClass}
              >
                <option value="">All districts</option>
                {DISTRICT_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="batch-sort" className={labelClass}>
                Sort by
              </label>
              <select
                id="batch-sort"
                value={sort}
                onChange={(event) =>
                  updateParams({ sort: event.target.value || undefined, page: 1 })
                }
                className={inputClass}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasFilters}
              className={cn(secondaryButtonClass, "w-full lg:w-auto")}
            >
              <RotateCcw className="size-4" />
              Reset
            </button>
          </div>

          {hasFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4 text-xs text-ink-soft">
              <SlidersHorizontal className="size-3.5 text-brand" />
              <span>Active filters:</span>
              {search && (
                <span className="rounded-full bg-brand/10 px-2.5 py-1 font-medium text-brand-strong">
                  Search: {search}
                </span>
              )}
              {category && (
                <span className="rounded-full bg-brand/10 px-2.5 py-1 font-medium text-brand-strong">
                  Category: {category}
                </span>
              )}
              {district && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 font-medium text-brand-strong">
                  <MapPin className="size-3" /> {district}
                </span>
              )}
              {sort !== "latest" && (
                <span className="rounded-full bg-brand/10 px-2.5 py-1 font-medium text-brand-strong">
                  Sort: {SORT_OPTIONS.find((item) => item.value === sort)?.label || sort}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-3xl border border-dashed border-red-200 bg-red-50/60 px-6 py-14 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-100 text-red-600">
              <Wheat className="size-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">
              Could not load harvest batches
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
              {error}
            </p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError("");
                router.refresh();
              }}
              className={cn(primaryButtonClass, "mt-6")}
            >
              Try again
            </button>
          </div>
        ) : batches.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-ink/15 bg-white/70 px-6 py-16 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-emerald-100 to-amber-100 text-4xl">
              🧺
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">
              No harvest batches match your search
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-soft">
              {hasFilters
                ? "Try a different crop name, category or district, or clear the filters to see every open harvest."
                : "No open harvest batches have been posted yet. Please check back soon."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className={cn(primaryButtonClass, "mt-6")}
              >
                <RotateCcw className="size-4" /> Clear all filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch, index) => (
                <BatchCard key={batch._id} batch={batch} index={index} />
              ))}
            </div>

            {/* Server-side pagination */}
            <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ink/10 pt-6 sm:flex-row">
              <p className="text-xs text-ink-soft">
                Showing{" "}
                <span className="font-semibold text-ink">
                  {(page - 1) * PAGE_LIMIT + 1}–
                  {Math.min(page * PAGE_LIMIT, total)}
                </span>{" "}
                of <span className="font-semibold text-ink">{total}</span> harvest
                batches · Page {page} of {totalPages}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className={cn(secondaryButtonClass, "px-3.5 py-2 text-xs")}
                >
                  <ChevronLeft className="size-4" /> Previous
                </button>
                {Array.from({ length: totalPages }).map((_, index) => {
                  const pageNumber = index + 1;
                  const active = pageNumber === page;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => goToPage(pageNumber)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "grid size-9 place-items-center rounded-full border text-xs font-semibold transition",
                        active
                          ? "border-brand bg-brand text-white shadow-[0_10px_20px_-12px_rgba(20,83,45,0.9)]"
                          : "border-ink/10 bg-white/70 text-ink-soft hover:border-brand/30 hover:text-ink"
                      )}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                  className={cn(secondaryButtonClass, "px-3.5 py-2 text-xs")}
                >
                  Next <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </>
        )}

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-ink/10 bg-[linear-gradient(120deg,rgba(220,252,231,0.6),rgba(254,243,199,0.5))] px-6 py-6 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-base font-bold text-ink">
              Not sure which harvest fits your kitchen?
            </h3>
            <p className="mt-1 text-sm text-ink-soft">
              Ask our AI Harvest Assistant for a recommendation from the live
              batches.
            </p>
          </div>
          <Link href="/ai" className={cn(primaryButtonClass, "shrink-0")}>
            Ask Krishi Assistant
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <SiteShell>
          <PageLoader label="Loading harvest batches..." />
        </SiteShell>
      }
    >
      <BatchesContent />
    </Suspense>
  );
}
