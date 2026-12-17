"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  colorOptions,
  countOptions,
  hasChoice,
  matchesCatalog,
  type CatalogQuery,
  type FilterOption,
  type IndexedVehicle,
  type SortKey,
} from "@/lib/catalog-filters";
import { Button } from "@/components/ui/button";

export function AdvancedFilters({
  vehicles,
  query,
  signedIn,
  showBody,
  showTrim,
  resultCount,
  onChange,
}: {
  vehicles: IndexedVehicle[];
  query: CatalogQuery;
  signedIn: boolean;
  showBody: boolean;
  showTrim: boolean;
  resultCount: number;
  onChange: (next: CatalogQuery) => void;
}) {
  const [open, setOpen] = useState(false);
  const counts = {
    steer: countOptions(vehicles, query, "steer", (vehicle) => vehicle.steerCode),
    trim: countOptions(vehicles, query, "trim", (vehicle) => vehicle.trim),
    body: countOptions(vehicles, query, "body", (vehicle) => vehicle.body),
    cab: countOptions(vehicles, query, "cab", (vehicle) => vehicle.cabLabel),
    engine: countOptions(vehicles, query, "engine", (vehicle) => vehicle.engineLabel),
    trans: countOptions(vehicles, query, "transmission", (vehicle) => vehicle.transmissionLabel),
    drive: countOptions(vehicles, query, "drive", (vehicle) => vehicle.driveLabel),
    interior: countOptions(vehicles, query, "interior", (vehicle) => vehicle.interiorGroup),
    market: countOptions(vehicles, query, "market", (vehicle) => vehicle.specMarket),
    emission: countOptions(vehicles, query, "emission", (vehicle) => vehicle.emissionLabel),
  };
  const qtyOptions = [5, 10]
    .map((value) => ({
      value: String(value),
      count: vehicles.filter((vehicle) => matchesCatalog(vehicle, query, "qty") && vehicle.unitsAvailable >= value).length,
    }))
    .filter((option) => option.count > 0);
  const colors = colorOptions(vehicles, query);
  const showPrice = signedIn && vehicles.some((vehicle) => vehicle.hasPrice);

  return (
    <div className="mt-4">
      <Button type="button" variant="outline" className="h-11 bg-white" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <SlidersHorizontal className="size-4" aria-hidden />
        Advanced filters
      </Button>
      <div
        className={open ? "fixed inset-0 z-50 overflow-y-auto bg-paper p-4 lg:static lg:z-auto lg:mt-4 lg:overflow-visible lg:bg-transparent lg:p-0" : "hidden"}
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-label="Advanced filters"
      >
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <h2 className="text-lg font-semibold text-navy">Advanced filters</h2>
          <button type="button" className="inline-flex size-11 items-center justify-center" onClick={() => setOpen(false)} aria-label="Close filters">
            <X className="size-5" />
          </button>
        </div>
        <div className="grid gap-6 rounded-2xl border border-border bg-white p-4 lg:grid-cols-2 xl:grid-cols-3">
          {hasChoice(counts.steer) ? (
            <Group label="Steering">
              {options(counts.steer, ["LHD", "RHD"]).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.steer === option.value} onClick={() => onChange({ ...query, steer: query.steer === option.value ? "" : option.value === "RHD" ? "RHD" : "LHD" })} />
              ))}
            </Group>
          ) : null}
          {showTrim && hasChoice(counts.trim) ? (
            <Group label="Trim">
              {options(counts.trim).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.trim === option.value} onClick={() => onChange({ ...query, trim: query.trim === option.value ? "" : option.value })} />
              ))}
            </Group>
          ) : null}
          {showBody && hasChoice(counts.body) ? (
            <Group label="Body type">
              {options(counts.body).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.bodies.includes(option.value)} onClick={() => onChange({ ...query, bodies: toggle(query.bodies, option.value) })} />
              ))}
            </Group>
          ) : null}
          {hasChoice(counts.cab) ? (
            <Group label="Cab type">
              {options(counts.cab, ["Single", "Double", "Crew"]).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.cabs.includes(option.value)} onClick={() => onChange({ ...query, cabs: toggle(query.cabs, option.value) })} />
              ))}
            </Group>
          ) : null}
          {hasChoice(counts.engine) ? (
            <Group label="Engine">
              {options(counts.engine).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.engines.includes(option.value)} onClick={() => onChange({ ...query, engines: toggle(query.engines, option.value) })} />
              ))}
            </Group>
          ) : null}
          {hasChoice(counts.trans) ? (
            <Group label="Transmission">
              {options(counts.trans, ["Automatic", "Manual"]).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.transmissions.includes(option.value)} onClick={() => onChange({ ...query, transmissions: toggle(query.transmissions, option.value) })} />
              ))}
            </Group>
          ) : null}
          {hasChoice(counts.drive) ? (
            <Group label="Drivetrain">
              {options(counts.drive, ["4x4", "4x2", "AWD", "FWD", "RWD"]).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.drives.includes(option.value)} onClick={() => onChange({ ...query, drives: toggle(query.drives, option.value) })} />
              ))}
            </Group>
          ) : null}
          {colors.length > 1 ? (
            <Group label="Exterior color">
              {colors.map((option) => (
                <button key={option.value} type="button" aria-pressed={query.colors.includes(option.value)} title={`${option.value} (${option.count})`} onClick={() => onChange({ ...query, colors: toggle(query.colors, option.value) })} className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 text-sm ${query.colors.includes(option.value) ? "border-navy bg-navy text-white" : "border-border bg-white"}`}>
                  <span className="size-4 rounded-full border border-black/10" style={{ background: option.swatch || "#d7dde6" }} />
                  {option.value}
                  <span className="tabular-nums opacity-70">{option.count}</span>
                </button>
              ))}
            </Group>
          ) : null}
          {hasChoice(counts.interior) ? (
            <Group label="Interior color">
              {options(counts.interior, ["Black", "Gray", "Brown/Beige", "Other"]).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.interiors.includes(option.value)} onClick={() => onChange({ ...query, interiors: toggle(query.interiors, option.value) })} />
              ))}
            </Group>
          ) : null}
          {options(counts.market, ["Belgium", "UAE", "Panama", "Other"]).filter((option) => option.value !== "USA" && option.value !== "Canada").length > 1 ? (
            <Group label="Spec market">
              {options(counts.market, ["Belgium", "UAE", "Panama", "Other"])
                .filter((option) => option.value !== "USA" && option.value !== "Canada")
                .map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.markets.includes(option.value)} onClick={() => onChange({ ...query, markets: toggle(query.markets, option.value) })} />
              ))}
            </Group>
          ) : null}
          {hasChoice(counts.emission) ? (
            <Group label="Emission standard">
              {options(counts.emission).map((option) => (
                <Pick key={option.value} label={option.value} count={option.count} pressed={query.emissions.includes(option.value)} onClick={() => onChange({ ...query, emissions: toggle(query.emissions, option.value) })} />
              ))}
            </Group>
          ) : null}
          {qtyOptions.length > 1 ? (
            <Group label="Quantity">
              {qtyOptions.map((option) => (
                <Pick key={option.value} label={`${option.value}+ units`} count={option.count} pressed={query.qty.includes(Number(option.value))} onClick={() => onChange({ ...query, qty: query.qty.includes(Number(option.value)) ? query.qty.filter((item) => item !== Number(option.value)) : [...query.qty, Number(option.value)] })} />
              ))}
            </Group>
          ) : null}
          {showPrice ? (
            <Group label="Price range">
              <label className="text-sm">
                Min
                <input inputMode="numeric" value={query.min} onChange={(event) => onChange({ ...query, min: event.target.value.replace(/[^\d]/g, "") })} className="mt-1 h-11 w-full rounded-lg border border-input px-3" />
              </label>
              <label className="text-sm">
                Max
                <input inputMode="numeric" value={query.max} onChange={(event) => onChange({ ...query, max: event.target.value.replace(/[^\d]/g, "") })} className="mt-1 h-11 w-full rounded-lg border border-input px-3" />
              </label>
            </Group>
          ) : null}
        </div>
        <div className="sticky bottom-0 mt-4 bg-paper py-3 lg:hidden">
          <Button type="button" className="h-11 w-full hover:bg-[#9a3412]" onClick={() => setOpen(false)}>
            Show {resultCount} vehicles
          </Button>
        </div>
      </div>
    </div>
  );
}

export const sortOptions: Array<{ value: SortKey; label: string; signedIn?: boolean }> = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Year newest" },
  { value: "oldest", label: "Year oldest" },
  { value: "make", label: "Make A–Z" },
  { value: "units", label: "Most units available" },
  { value: "price-asc", label: "Price: low to high", signedIn: true },
  { value: "price-desc", label: "Price: high to low", signedIn: true },
];

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Pick({ label, count, pressed, onClick }: { label: string; count: number; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm ${pressed ? "border-navy bg-navy text-white" : "border-border bg-paper text-navy"}`}>
      {label}
      <span className="tabular-nums opacity-70">{count}</span>
    </button>
  );
}

function options(counts: FilterOption[], preferred: string[] = []) {
  const rank = new Map(preferred.map((value, index) => [value, index]));
  return counts
    .filter((option) => option.count > 0)
    .sort((a, b) => (rank.get(a.value) ?? 99) - (rank.get(b.value) ?? 99) || a.value.localeCompare(b.value));
}

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}
