"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { QuoteDialog } from "@/components/quote-dialog";
import { VehicleCard } from "@/components/vehicle-card";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { shortStatus, type PublicVehicle } from "@/lib/vehicles";

type SortKey = "listed" | "price-asc" | "price-desc" | "year-desc" | "year-asc";

type Filters = {
  make: string;
  model: string;
  body: string;
  status: string;
  market: string;
  min: string;
  max: string;
  sort: SortKey;
};

const emptyFilters: Filters = {
  make: "",
  model: "",
  body: "",
  status: "",
  market: "",
  min: "",
  max: "",
  sort: "listed",
};

const statusOrder = ["available", "on_hold", "in_transit", "sold"];

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

export function InventoryExplorer({
  vehicles,
  issues,
}: {
  vehicles: PublicVehicle[];
  issues: string[];
}) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quoteVehicle, setQuoteVehicle] = useState<PublicVehicle | null>(null);

  const makes = unique(vehicles.map((vehicle) => vehicle.make));
  const models = unique(
    vehicles
      .filter((vehicle) => !filters.make || vehicle.make === filters.make)
      .map((vehicle) => vehicle.model),
  );
  const bodies = unique(vehicles.map((vehicle) => vehicle.body).filter(Boolean));
  const markets = unique(vehicles.map((vehicle) => vehicle.specMarket));
  const statuses = [
    ...statusOrder.filter((status) => vehicles.some((vehicle) => vehicle.status === status)),
    ...unique(vehicles.map((vehicle) => vehicle.status)).filter((status) => !statusOrder.includes(status)),
  ];

  const visible = applyFilters(vehicles, filters);
  const activeCount = [
    filters.make,
    filters.model,
    filters.body,
    filters.status,
    filters.market,
    filters.min,
    filters.max,
  ].filter(Boolean).length;
  const hasExamples = vehicles.some((vehicle) => vehicle.isExample);

  function update(patch: Partial<Filters>) {
    setFilters((current) => {
      const next = { ...current, ...patch };
      if (patch.make && patch.make !== current.make) {
        const stillValid = vehicles.some(
          (vehicle) => vehicle.make === next.make && vehicle.model === next.model,
        );
        if (!stillValid) next.model = "";
      }
      return next;
    });
  }

  const fields = (
    <>
      <Field label="Make">
        <select
          className={selectClass}
          value={filters.make}
          onChange={(event) => update({ make: event.target.value })}
        >
          <option value="">All makes</option>
          {makes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Model">
        <select
          className={selectClass}
          value={filters.model}
          onChange={(event) => update({ model: event.target.value })}
        >
          <option value="">All models</option>
          {models.map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Body">
        <select
          className={selectClass}
          value={filters.body}
          onChange={(event) => update({ body: event.target.value })}
        >
          <option value="">All bodies</option>
          {bodies.map((body) => (
            <option key={body} value={body}>
              {body}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Status">
        <select
          className={selectClass}
          value={filters.status}
          onChange={(event) => update({ status: event.target.value })}
        >
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {shortStatus(status)}
            </option>
          ))}
        </select>
      </Field>
      {markets.length > 0 ? (
        <Field label="Market">
          <select
            className={selectClass}
            value={filters.market}
            onChange={(event) => update({ market: event.target.value })}
          >
            <option value="">All markets</option>
            {markets.map((market) => (
              <option key={market} value={market}>
                {market}
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <Field label="Min price">
        <input
          className={selectClass}
          inputMode="numeric"
          placeholder="Any"
          value={filters.min}
          onChange={(event) => update({ min: event.target.value.replace(/[^\d]/g, "") })}
          aria-label="Minimum price in US dollars"
        />
      </Field>
      <Field label="Max price">
        <input
          className={selectClass}
          inputMode="numeric"
          placeholder="Any"
          value={filters.max}
          onChange={(event) => update({ max: event.target.value.replace(/[^\d]/g, "") })}
          aria-label="Maximum price in US dollars"
        />
      </Field>
    </>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {hasExamples ? (
        <p className="mb-6 rounded-lg border border-border bg-white px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          Vehicles marked <span className="font-medium text-foreground">Example</span> use sample
          specifications, prices, and photos.
        </p>
      ) : null}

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
        <div className="flex items-center gap-2 md:hidden">
          <Field label="Sort" className="min-w-0 flex-1">
            <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} />
          </Field>
          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger
              className="mt-6 inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-input bg-white px-3 text-sm font-medium"
              aria-label="Open filters"
            >
              <SlidersHorizontal className="size-4" />
              Filters
              {activeCount > 0 ? (
                <span className="rounded-full bg-navy px-1.5 text-xs text-white">{activeCount}</span>
              ) : null}
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="grid gap-4 px-4 pb-2">{fields}</div>
              <SheetFooter className="flex-row">
                <Button type="button" variant="outline" className="h-11 flex-1" onClick={() => setFilters(emptyFilters)}>
                  Clear
                </Button>
                <Button type="button" className="h-11 flex-1 hover:bg-[#9a3412]" onClick={() => setFiltersOpen(false)}>
                  Show {visible.length}
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden gap-3 md:grid md:grid-cols-2 lg:grid-cols-4">
          {fields}
          <Field label="Sort">
            <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} />
          </Field>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <p className="text-muted-foreground">
            Showing {visible.length} of {vehicles.length}
          </p>
          {activeCount > 0 || filters.sort !== "listed" ? (
            <button
              type="button"
              className="font-medium text-navy underline-offset-4 hover:underline"
              onClick={() => setFilters(emptyFilters)}
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {vehicles.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold">No vehicles in the table yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Add a row to data/inventory.csv and refresh this page. The new vehicle will appear here.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <h2 className="text-lg font-semibold">No vehicles match these filters</h2>
          <p className="mt-2 text-sm text-muted-foreground">Clear a filter or widen the price range.</p>
          <Button type="button" className="mt-6 h-11 hover:bg-[#9a3412]" onClick={() => setFilters(emptyFilters)}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}

function SortSelect({ value, onChange }: { value: SortKey; onChange: (value: SortKey) => void }) {
  return (
    <select
      className={selectClass}
      value={value}
      onChange={(event) => onChange(event.target.value as SortKey)}
      aria-label="Sort vehicles"
    >
      <option value="listed">As listed</option>
      <option value="price-asc">Price: low to high</option>
      <option value="price-desc">Price: high to low</option>
      <option value="year-desc">Year: newest</option>
      <option value="year-asc">Year: oldest</option>
    </select>
  );
}

function applyFilters(vehicles: PublicVehicle[], filters: Filters) {
  const min = filters.min === "" ? null : Number(filters.min);
  const max = filters.max === "" ? null : Number(filters.max);
  const filtered = vehicles.filter((vehicle) => {
    if (filters.make && vehicle.make !== filters.make) return false;
    if (filters.model && vehicle.model !== filters.model) return false;
    if (filters.body && vehicle.body !== filters.body) return false;
    if (filters.status && vehicle.status !== filters.status) return false;
    if (filters.market && vehicle.specMarket !== filters.market) return false;
    if (min != null && (vehicle.priceUsd == null || vehicle.priceUsd < min)) return false;
    if (max != null && (vehicle.priceUsd == null || vehicle.priceUsd > max)) return false;
    return true;
  });

  if (filters.sort === "listed") return filtered;
  return [...filtered].sort((a, b) => {
    if (filters.sort === "year-asc") return a.year - b.year || a.make.localeCompare(b.make);
    if (filters.sort === "year-desc") return b.year - a.year || a.make.localeCompare(b.make);
    if (a.priceUsd == null && b.priceUsd == null) return 0;
    if (a.priceUsd == null) return 1;
    if (b.priceUsd == null) return -1;
    return filters.sort === "price-asc" ? a.priceUsd - b.priceUsd : b.priceUsd - a.priceUsd;
  });
}

function unique(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}
