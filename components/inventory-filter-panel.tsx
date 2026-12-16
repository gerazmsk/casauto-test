"use client";

import { Children, useState } from "react";
import { cn } from "cn";
import {
  bodyOrder,
  byPreferred,
  cabChoices,
  colorOptions,
  countOptions,
  driveOrder,
  hasChoice,
  matchesCatalog,
  interiorOrder,
  marketOrder,
  sortLabels,
  type CatalogQuery,
  type FilterOption,
  type IndexedVehicle,
  type SortKey,
} from "@/lib/catalog-filters";

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

export function InventoryFilterPanel({
  vehicles,
  query,
  onChange,
  showPrices,
  showSort,
}: {
  vehicles: IndexedVehicle[];
  query: CatalogQuery;
  onChange: (next: CatalogQuery) => void;
  showPrices: boolean;
  showSort: boolean;
}) {
  const makes = byPreferred(countOptions(vehicles, query, "make", (vehicle) => vehicle.make), []);
  const models = byPreferred(countOptions(vehicles, query, "model", (vehicle) => vehicle.model), []);
  const trims = query.model
    ? byPreferred(countOptions(vehicles, query, "trim", (vehicle) => vehicle.trim), [])
    : [];
  const years = countOptions(vehicles, query, "year", (vehicle) => String(vehicle.year)).sort(
    (a, b) => Number(b.value) - Number(a.value),
  );
  const bodies = byPreferred(countOptions(vehicles, query, "body", (vehicle) => vehicle.body), bodyOrder);
  const cabs = byPreferred(countOptions(vehicles, query, "cab", (vehicle) => vehicle.cabLabel), cabChoices());
  const fuels = byPreferred(countOptions(vehicles, query, "fuel", (vehicle) => vehicle.fuel), [
    "Gasoline",
    "Diesel",
    "Hybrid",
    "PHEV",
    "Electric",
  ]);
  const engines = countOptions(vehicles, query, "engine", (vehicle) => vehicle.engineLabel).sort(
    (a, b) => parseFloat(a.value) - parseFloat(b.value) || a.label.localeCompare(b.label),
  );
  const transmissions = byPreferred(
    countOptions(vehicles, query, "transmission", (vehicle) => vehicle.transmissionLabel),
    ["Automatic", "Manual"],
  );
  const drives = byPreferred(countOptions(vehicles, query, "drive", (vehicle) => vehicle.driveLabel), driveOrder);
  const steering = byPreferred(countOptions(vehicles, query, "steer", (vehicle) => vehicle.steerCode), ["LHD", "RHD"]);
  const colors = colorOptions(vehicles, query);
  const interiors = byPreferred(
    countOptions(vehicles, query, "interior", (vehicle) => vehicle.interiorGroup),
    interiorOrder,
  );
  const markets = byPreferred(countOptions(vehicles, query, "market", (vehicle) => vehicle.specMarket), marketOrder);
  const emissions = byPreferred(countOptions(vehicles, query, "emission", (vehicle) => vehicle.emissionLabel), []);
  const quantities = [5, 10].map((minimum) => ({
    value: String(minimum),
    label: `${minimum}+ units`,
    count: vehicles.filter(
      (vehicle) => vehicle.unitsAvailable >= minimum && matchesCatalog(vehicle, query, "qty"),
    ).length,
  }));

  return (
    <div>
      {showSort ? (
        <label className="mb-4 block">
          <FieldLabel>Sort</FieldLabel>
          <select
            className={selectClass}
            value={query.sort}
            onChange={(event) => onChange({ ...query, sort: event.target.value as SortKey })}
          >
            {sortLabels(showPrices).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {hasChoice(makes) || hasChoice(models) || (query.model && hasChoice(trims)) || hasChoice(years) ? (
      <Group title="Vehicle" defaultOpen selected={countSelected([query.make, query.model, query.trim], query.years.length)}>
        <SelectField
          label="Make"
          value={query.make}
          options={makes}
          placeholder="All makes"
          onChange={(make) => onChange({ ...query, make, model: "", trim: "" })}
        />
        <SelectField
          label="Model"
          value={query.model}
          options={models}
          placeholder="All models"
          onChange={(model) => onChange({ ...query, model, trim: "" })}
        />
        {query.model ? (
          <SelectField
            label="Trim"
            value={query.trim}
            options={trims}
            placeholder="All trims"
            onChange={(trim) => onChange({ ...query, trim })}
          />
        ) : null}
        <ChoiceSet
          label="Year"
          options={years}
          selected={query.years.map(String)}
          onToggle={(value) => onChange({ ...query, years: toggleNumber(query.years, Number(value)) })}
        />
      </Group>
      ) : null}

      {hasChoice(bodies) || hasChoice(cabs) ? (
      <Group title="Body" defaultOpen selected={query.bodies.length + query.cabs.length}>
        <ChoiceSet
          label="Body type"
          options={bodies}
          selected={query.bodies}
          onToggle={(value) => onChange({ ...query, bodies: toggle(query.bodies, value) })}
        />
        <ChoiceSet
          label="Cab type"
          options={cabs}
          selected={query.cabs}
          onToggle={(value) => onChange({ ...query, cabs: toggle(query.cabs, value) })}
        />
      </Group>
      ) : null}

      {hasChoice(fuels) || hasChoice(engines) || hasChoice(transmissions) || hasChoice(drives) ? (
      <Group
        title="Engine & drive"
        selected={query.fuels.length + query.engines.length + query.transmissions.length + query.drives.length}
      >
        <ChoiceSet
          label="Fuel"
          options={fuels}
          selected={query.fuels}
          onToggle={(value) => onChange({ ...query, fuels: toggle(query.fuels, value) })}
        />
        <CheckSet
          label="Engine"
          options={engines}
          selected={query.engines}
          onToggle={(value) => onChange({ ...query, engines: toggle(query.engines, value) })}
        />
        <ChoiceSet
          label="Transmission"
          options={transmissions}
          selected={query.transmissions}
          onToggle={(value) => onChange({ ...query, transmissions: toggle(query.transmissions, value) })}
        />
        <ChoiceSet
          label="Drivetrain"
          options={drives}
          selected={query.drives}
          onToggle={(value) => onChange({ ...query, drives: toggle(query.drives, value) })}
        />
      </Group>
      ) : null}

      {hasChoice(colors) || hasChoice(interiors) ? (
      <Group title="Colors" selected={query.colors.length + query.interiors.length}>
        <ChoiceSet
          label="Exterior color"
          options={colors}
          selected={query.colors}
          onToggle={(value) => onChange({ ...query, colors: toggle(query.colors, value) })}
        />
        <ChoiceSet
          label="Interior color"
          options={interiors}
          selected={query.interiors}
          onToggle={(value) => onChange({ ...query, interiors: toggle(query.interiors, value) })}
        />
      </Group>
      ) : null}

      {hasChoice(steering) || hasChoice(markets) || hasChoice(emissions) ? (
      <Group title="Export specs" selected={(query.steer ? 1 : 0) + query.markets.length + query.emissions.length}>
        <ChoiceSet
          label="Steering"
          options={steering}
          selected={query.steer ? [query.steer] : []}
          onToggle={(value) =>
            onChange({ ...query, steer: query.steer === value ? "" : (value as "LHD" | "RHD") })
          }
        />
        <ChoiceSet
          label="Spec market"
          options={markets}
          selected={query.markets}
          onToggle={(value) => onChange({ ...query, markets: toggle(query.markets, value) })}
        />
        <ChoiceSet
          label="Emission standard"
          options={emissions}
          selected={query.emissions}
          onToggle={(value) => onChange({ ...query, emissions: toggle(query.emissions, value) })}
        />
      </Group>
      ) : null}

      {hasChoice(quantities) ? (
      <Group title="Quantity" selected={query.qty.length}>
        <ChoiceSet
          label="Units available"
          options={quantities}
          selected={query.qty.map(String)}
          onToggle={(value) => onChange({ ...query, qty: toggleNumber(query.qty, Number(value)) })}
        />
      </Group>
      ) : null}

      {showPrices ? (
        <Group title="Price" selected={query.min || query.max ? 1 : 0}>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <FieldLabel>Min price</FieldLabel>
              <input
                className={selectClass}
                inputMode="numeric"
                placeholder="Any"
                aria-label="Minimum price in US dollars"
                value={query.min}
                onChange={(event) => onChange({ ...query, min: event.target.value.replace(/[^\d]/g, "") })}
              />
            </label>
            <label>
              <FieldLabel>Max price</FieldLabel>
              <input
                className={selectClass}
                inputMode="numeric"
                placeholder="Any"
                aria-label="Maximum price in US dollars"
                value={query.max}
                onChange={(event) => onChange({ ...query, max: event.target.value.replace(/[^\d]/g, "") })}
              />
            </label>
          </div>
        </Group>
      ) : null}
    </div>
  );
}

export function topSelects(vehicles: IndexedVehicle[], query: CatalogQuery) {
  return {
    makes: byPreferred(countOptions(vehicles, query, "make", (vehicle) => vehicle.make), []),
    models: byPreferred(countOptions(vehicles, query, "model", (vehicle) => vehicle.model), []),
    bodies: byPreferred(countOptions(vehicles, query, "body", (vehicle) => vehicle.body), bodyOrder),
    steering: byPreferred(countOptions(vehicles, query, "steer", (vehicle) => vehicle.steerCode), ["LHD", "RHD"]),
  };
}

function Group({
  title,
  defaultOpen = false,
  selected,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  selected: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (Children.toArray(children).length === 0) return null;
  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="border-b border-border"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm font-medium text-navy [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <span className="flex items-center gap-2">
          {selected > 0 ? (
            <span className="rounded-full bg-navy px-2 py-0.5 text-xs font-medium text-white">{selected}</span>
          ) : null}
          <span className={cn("text-muted-foreground transition", open && "rotate-180")} aria-hidden>
            ▾
          </span>
        </span>
      </summary>
      <div className="grid gap-4 pb-4">{children}</div>
    </details>
  );
}

function SelectField({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  placeholder: string;
  onChange: (value: string) => void;
}) {
  if (!hasChoice(options)) return null;
  const visible = options.filter((option) => option.count > 0);
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <select className={selectClass} value={visible.some((option) => option.value === value) ? value : ""} onChange={(event) => onChange(event.target.value)}>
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

function ChoiceSet({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  if (!hasChoice(options)) return null;
  const visible = options.filter((option) => option.count > 0);
  return (
    <fieldset>
      <legend className="mb-2 text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {visible.map((option) => {
          const on = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(option.value)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm",
                on ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-border",
              )}
            >
              {option.swatch ? (
                <span
                  className="size-3.5 rounded-full ring-1 ring-black/15 ring-inset"
                  style={{ backgroundColor: option.swatch }}
                  aria-hidden
                />
              ) : null}
              {option.label}
              <span className={cn("tabular-nums", on ? "text-white/70" : "text-muted-foreground")}>{option.count}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function CheckSet({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  if (!hasChoice(options)) return null;
  const visible = options.filter((option) => option.count > 0);
  return (
    <fieldset>
      <legend className="mb-2 text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">{label}</legend>
      <ul className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
        {visible.map((option) => (
          <li key={option.value}>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-[#0e1c36]"
                  checked={selected.includes(option.value)}
                  onChange={() => onToggle(option.value)}
                />
                {option.label}
              </span>
              <span className="tabular-nums text-muted-foreground">{option.count}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1.5 block text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
      {children}
    </span>
  );
}

function countSelected(values: string[], extra: number) {
  return values.filter(Boolean).length + extra;
}

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function toggleNumber(values: number[], value: number) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}
