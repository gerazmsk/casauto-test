"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { QuoteDialog } from "@/components/quote-dialog";
import { VehicleCard } from "@/components/vehicle-card";
import { InventoryFilterPanel, topSelects } from "@/components/inventory-filter-panel";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import {
  activeChips,
  applyCatalog,
  catalogSearchParams,
  clearedFilters,
  countOptions,
  hasChoice,
  indexVehicle,
  matchesCatalog,
  parseCatalogQuery,
  quickChipSelected,
  quickChips,
  sortLabels,
  toggleQuickChip,
  vehicleCountLabel,
  type CatalogQuery,
  type SortKey,
} from "@/lib/catalog-filters";
import type { PublicVehicle } from "@/lib/vehicles";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

export function InventoryExplorer({
  vehicles,
  issues,
  canSeePrices,
}: {
  vehicles: PublicVehicle[];
  issues: string[];
  canSeePrices: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const indexed = vehicles.map(indexVehicle);
  const query = parseCatalogQuery(searchParams, canSeePrices);
  const [search, setSearch] = useState(query.q);
  const [seenSearch, setSeenSearch] = useState(query.q);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quoteVehicle, setQuoteVehicle] = useState<PublicVehicle | null>(null);

  if (query.q !== seenSearch) {
    setSeenSearch(query.q);
    setSearch(query.q);
  }

  const liveQuery = { ...query, q: search };
  const visible = applyCatalog(indexed, liveQuery);
  const chips = activeChips(liveQuery);
  const selects = topSelects(indexed, liveQuery);
  const showPrices = canSeePrices && indexed.some((vehicle) => vehicle.priceUsd != null);

  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [filtersOpen]);

  function commit(next: CatalogQuery) {
    setSearch(next.q);
    setSeenSearch(next.q);
    const qs = catalogSearchParams(next).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function commitSearch(value: string) {
    setSearch(value);
    const qs = catalogSearchParams({ ...query, q: value }).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {issues.length > 0 ? (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">Some rows need a fix</p>
          <ul className="mt-1 list-disc pl-5">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="rounded-xl border border-border bg-white p-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 lg:flex lg:flex-wrap">
          <label className="min-w-0 lg:w-52 lg:flex-1">
            <FieldLabel>Search</FieldLabel>
            <input
              type="search"
              value={search}
              onChange={(event) => commitSearch(event.target.value)}
              placeholder="Make, model, or trim"
              aria-label="Search by make, model, or trim"
              className={selectClass}
            />
          </label>
          <Button
            type="button"
            variant="outline"
            className="h-11 shrink-0 lg:hidden"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal className="size-4" />
            Filters
            {chips.length > 0 ? (
              <span className="rounded-full bg-navy px-1.5 text-xs text-white">{chips.length}</span>
            ) : null}
          </Button>
          <TopSelect
            label="Make"
            value={liveQuery.make}
            options={selects.makes}
            placeholder="All makes"
            onChange={(make) => commit({ ...liveQuery, make, model: "", trim: "" })}
          />
          <TopSelect
            label="Model"
            value={liveQuery.model}
            options={selects.models}
            placeholder="All models"
            onChange={(model) => commit({ ...liveQuery, model, trim: "" })}
          />
          <TopSelect
            label="Body type"
            value={liveQuery.bodies.length === 1 ? liveQuery.bodies[0] : ""}
            options={selects.bodies}
            placeholder={liveQuery.bodies.length > 1 ? `${liveQuery.bodies.length} selected` : "All bodies"}
            onChange={(body) => commit({ ...liveQuery, bodies: body ? [body] : [] })}
          />
          <TopSelect
            label="Steering"
            value={liveQuery.steer}
            options={selects.steering}
            placeholder="LHD / RHD"
            onChange={(steer) => commit({ ...liveQuery, steer: steer === "LHD" || steer === "RHD" ? steer : "" })}
          />
          <label className="hidden w-36 lg:block">
            <FieldLabel>Sort</FieldLabel>
            <select
              className={selectClass}
              value={liveQuery.sort}
              aria-label="Sort vehicles"
              onChange={(event) => commit({ ...liveQuery, sort: event.target.value as SortKey })}
            >
              {sortLabels(showPrices).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <p className="col-span-2 hidden pb-3 text-sm whitespace-nowrap text-muted-foreground lg:ml-auto lg:block" aria-live="polite">
            {vehicleCountLabel(visible.length)}
          </p>
        </div>
        <p className="mt-3 text-sm text-muted-foreground lg:hidden" aria-live="polite">
          {vehicleCountLabel(visible.length)}
        </p>

        <QuickRow vehicles={indexed} query={liveQuery} onChange={commit} />
      </div>

      {chips.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => commit(chip.remove(liveQuery))}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-sm text-navy ring-1 ring-border"
            >
              {chip.label}
              <X className="size-3.5" aria-hidden />
              <span className="sr-only">Remove {chip.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => commit(clearedFilters(liveQuery))}
            className="h-9 px-2 text-sm font-medium text-navy underline-offset-4 hover:underline"
          >
            Clear all
          </button>
        </div>
      ) : null}

      <div className="mt-6 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <aside className="sticky top-4 hidden max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border border-border bg-white px-4 lg:block">
          <InventoryFilterPanel
            vehicles={indexed}
            query={liveQuery}
            onChange={commit}
            showPrices={showPrices}
            showSort={false}
          />
        </aside>

        {vehicles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No vehicles in the table yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Add a row to data/inventory.csv and refresh this page. The new vehicle will appear here.
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-semibold">No vehicles match these filters</h2>
            <p className="mt-2 text-sm text-muted-foreground">Clear a filter or try another search.</p>
            <Button type="button" className="mt-6 h-11 hover:bg-[#9a3412]" onClick={() => commit(clearedFilters(liveQuery))}>
              Clear all
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((vehicle, index) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                priority={index < 3}
                onQuote={setQuoteVehicle}
              />
            ))}
          </div>
        )}
      </div>

      {filtersOpen ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="flex h-14 items-center justify-between gap-3 border-b border-border px-4">
            <h2 className="text-base font-semibold text-navy">Filters</h2>
            {chips.length > 0 ? (
              <button
                type="button"
                className="text-sm font-medium text-navy underline-offset-4 hover:underline"
                onClick={() => commit(clearedFilters(liveQuery))}
              >
                Clear all
              </button>
            ) : null}
            <button type="button" className="inline-flex size-11 items-center justify-center" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <InventoryFilterPanel
              vehicles={indexed}
              query={liveQuery}
              onChange={commit}
              showPrices={showPrices}
              showSort
            />
          </div>
          <div className="border-t border-border p-4">
            <Button type="button" className="h-11 w-full hover:bg-[#9a3412]" onClick={() => setFiltersOpen(false)}>
              Show {visible.length} {visible.length === 1 ? "vehicle" : "vehicles"}
            </Button>
          </div>
        </div>
      ) : null}

      <QuoteDialog
        vehicle={quoteVehicle}
        open={quoteVehicle != null}
        onOpenChange={(open) => {
          if (!open) setQuoteVehicle(null);
        }}
      />
    </div>
  );
}

function QuickRow({
  vehicles,
  query,
  onChange,
}: {
  vehicles: ReturnType<typeof indexVehicle>[];
  query: CatalogQuery;
  onChange: (next: CatalogQuery) => void;
}) {
  const bodies = countOptions(vehicles, query, "body", (vehicle) => vehicle.body);
  const fuels = countOptions(vehicles, query, "fuel", (vehicle) => vehicle.fuel);
  const drives = countOptions(vehicles, query, "drive", (vehicle) => vehicle.driveLabel);
  const steering = countOptions(vehicles, query, "steer", (vehicle) => vehicle.steerCode);
  const quantities = [5, 10].map((minimum) => ({
    value: String(minimum),
    count: vehicles.filter(
      (vehicle) => vehicle.unitsAvailable >= minimum && matchesCatalog(vehicle, query, "qty"),
    ).length,
  }));
  const lists = { body: bodies, fuel: fuels, drive: drives, steer: steering, qty: quantities };

  const chips = quickChips.flatMap((chip) => {
    const options = lists[chip.kind];
    const option = options.find((item) => item.value === chip.value);
    const count = option?.count ?? 0;
    if (count <= 0 || !hasChoice(options)) return [];
    return [{ ...chip, count }];
  });
  if (chips.length === 0) return null;

  return (
    <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
      {chips.map((chip) => {
        const on = quickChipSelected(query, chip);
        return (
          <button
            key={chip.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(toggleQuickChip(query, chip))}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm",
              on ? "bg-navy text-white" : "bg-[#f7f8fa] text-navy ring-1 ring-border",
            )}
          >
            {chip.label}
            <span className={cn("tabular-nums", on ? "text-white/70" : "text-muted-foreground")}>{chip.count}</span>
          </button>
        );
      })}
    </div>
  );
}

function TopSelect({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string; count: number }[];
  placeholder: string;
  onChange: (value: string) => void;
}) {
  if (!hasChoice(options)) return null;
  const visible = options.filter((option) => option.count > 0);
  return (
    <label className="hidden w-32 lg:block">
      <FieldLabel>{label}</FieldLabel>
      <select
        className={selectClass}
        value={visible.some((option) => option.value === value) ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {visible.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>
    </label>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
      {children}
    </span>
  );
}
