import { displayColor, swatchColor, type PublicVehicle } from "@/lib/vehicles";

export const sorts = ["featured", "newest", "oldest", "make", "units", "price-asc", "price-desc"] as const;

export type SortKey = (typeof sorts)[number];

export type CatalogQuery = {
  q: string;
  make: string;
  model: string;
  trim: string;
  years: number[];
  bodies: string[];
  cabs: string[];
  fuels: string[];
  engines: string[];
  transmissions: string[];
  drives: string[];
  steer: "" | "LHD" | "RHD";
  colors: string[];
  interiors: string[];
  markets: string[];
  emissions: string[];
  qty: number[];
  sort: SortKey;
  min: string;
  max: string;
};

export type IndexedVehicle = PublicVehicle & {
  cabLabel: string;
  engineLabel: string;
  transmissionLabel: string;
  driveLabel: string;
  steerCode: "" | "LHD" | "RHD";
  colorLabel: string;
  interiorGroup: string;
  emissionLabel: string;
};

export type FilterOption = {
  value: string;
  label: string;
  count: number;
  swatch?: string;
};

export type ActiveChip = {
  id: string;
  label: string;
  remove: (query: CatalogQuery) => CatalogQuery;
};

type Skip =
  | "make"
  | "model"
  | "trim"
  | "year"
  | "body"
  | "cab"
  | "fuel"
  | "engine"
  | "transmission"
  | "drive"
  | "steer"
  | "color"
  | "interior"
  | "market"
  | "emission"
  | "qty"
  | "price";

export const emptyCatalogQuery: CatalogQuery = {
  q: "",
  make: "",
  model: "",
  trim: "",
  years: [],
  bodies: [],
  cabs: [],
  fuels: [],
  engines: [],
  transmissions: [],
  drives: [],
  steer: "",
  colors: [],
  interiors: [],
  markets: [],
  emissions: [],
  qty: [],
  sort: "featured",
  min: "",
  max: "",
};

const marketOrder = ["Belgium", "USA", "Canada", "UAE", "Panama", "Other"];
const driveOrder = ["4x4", "4x2", "AWD", "FWD", "RWD"];
const interiorOrder = ["Black", "Gray", "Brown/Beige", "Other"];
const bodyOrder = ["Pickup", "SUV", "Van", "Crossover", "Sedan", "Hatchback", "Convertible", "Minibus", "Chassis Cab"];

export function indexVehicle(vehicle: PublicVehicle): IndexedVehicle {
  return {
    ...vehicle,
    cabLabel: cabLabel(vehicle.cab),
    engineLabel: engineLabel(vehicle.engine),
    transmissionLabel: transmissionLabel(vehicle.transmission),
    driveLabel: driveLabel(vehicle.drivetrain),
    steerCode: steerCode(vehicle.steering),
    colorLabel: displayColor(vehicle.exteriorColor),
    interiorGroup: interiorGroup(vehicle.interiorColor),
    emissionLabel: emissionStandard(vehicle.emissions),
  };
}

export function parseCatalogQuery(params: URLSearchParams, canSeePrices: boolean): CatalogQuery {
  const sort = parseSort(params.get("sort"), canSeePrices);
  return {
    q: (params.get("q") ?? "").trim().slice(0, 80),
    make: params.get("make") ?? "",
    model: params.get("model") ?? "",
    trim: params.get("trim") ?? "",
    years: numberList(params.get("year")),
    bodies: textList(params.get("body")),
    cabs: textList(params.get("cab")).filter((value) => ["Single", "Double", "Crew"].includes(value)),
    fuels: textList(params.get("fuel")),
    engines: textList(params.get("engine")),
    transmissions: textList(params.get("trans")).filter((value) => value === "Automatic" || value === "Manual"),
    drives: textList(params.get("drive")).filter((value) => driveOrder.includes(value)),
    steer: readSteer(params.get("steer")),
    colors: textList(params.get("color")),
    interiors: textList(params.get("interior")).filter((value) => interiorOrder.includes(value)),
    markets: textList(params.get("market")),
    emissions: textList(params.get("emission")),
    qty: numberList(params.get("qty")).filter((value) => value === 5 || value === 10),
    sort,
    min: canSeePrices ? digits(params.get("min")) : "",
    max: canSeePrices ? digits(params.get("max")) : "",
  };
}

function readSteer(value: string | null): "" | "LHD" | "RHD" {
  return value === "LHD" || value === "RHD" ? value : "";
}

export function catalogSearchParams(query: CatalogQuery): URLSearchParams {
  const params = new URLSearchParams();
  setText(params, "q", query.q);
  setText(params, "make", query.make);
  setText(params, "model", query.model);
  setText(params, "trim", query.trim);
  setList(params, "year", query.years.map(String));
  setList(params, "body", query.bodies);
  setList(params, "cab", query.cabs);
  setList(params, "fuel", query.fuels);
  setList(params, "engine", query.engines);
  setList(params, "trans", query.transmissions);
  setList(params, "drive", query.drives);
  setText(params, "steer", query.steer);
  setList(params, "color", query.colors);
  setList(params, "interior", query.interiors);
  setList(params, "market", query.markets);
  setList(params, "emission", query.emissions);
  setList(params, "qty", query.qty.map(String));
  if (query.sort !== "featured") params.set("sort", query.sort);
  setText(params, "min", query.min);
  setText(params, "max", query.max);
  return params;
}

export function clearedFilters(query: CatalogQuery): CatalogQuery {
  return { ...emptyCatalogQuery, sort: query.sort };
}

export function applyCatalog(vehicles: IndexedVehicle[], query: CatalogQuery) {
  const filtered = vehicles.filter((vehicle) => passes(vehicle, query));
  if (query.sort === "featured") return filtered;
  return [...filtered].sort((a, b) => compareVehicles(a, b, query.sort));
}

export function countOptions(
  vehicles: IndexedVehicle[],
  query: CatalogQuery,
  skip: Skip,
  valueOf: (vehicle: IndexedVehicle) => string,
) {
  const counts = new Map<string, number>();
  for (const vehicle of vehicles) {
    if (!passes(vehicle, query, skip)) continue;
    const value = valueOf(vehicle);
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].map(([value, count]) => ({ value, label: value, count }));
}

export function colorOptions(vehicles: IndexedVehicle[], query: CatalogQuery): FilterOption[] {
  const counts = new Map<string, { count: number; swatch: string }>();
  for (const vehicle of vehicles) {
    if (!passes(vehicle, query, "color") || !vehicle.colorLabel) continue;
    const current = counts.get(vehicle.colorLabel);
    if (current) current.count += 1;
    else {
      counts.set(vehicle.colorLabel, {
        count: 1,
        swatch: swatchColor(vehicle.exteriorColorHex, vehicle.exteriorColor),
      });
    }
  }
  return [...counts.entries()]
    .map(([value, info]) => ({ value, label: value, count: info.count, swatch: info.swatch }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function hasChoice(options: Array<{ count: number }>) {
  return options.filter((option) => option.count > 0).length > 1;
}

export function matchesCatalog(vehicle: IndexedVehicle, query: CatalogQuery, skip?: Skip) {
  return passes(vehicle, query, skip);
}

export function byPreferred(options: FilterOption[], preferred: string[]) {
  const rank = new Map(preferred.map((value, index) => [value, index]));
  return [...options].sort((a, b) => {
    const left = rank.get(a.value) ?? preferred.length;
    const right = rank.get(b.value) ?? preferred.length;
    if (left !== right) return left - right;
    return a.label.localeCompare(b.label);
  });
}

export function sortLabels(canSeePrices: boolean): Array<{ value: SortKey; label: string }> {
  const labels: Array<{ value: SortKey; label: string }> = [
    { value: "featured", label: "Featured" },
    { value: "newest", label: "Year: newest" },
    { value: "oldest", label: "Year: oldest" },
    { value: "make", label: "Make A–Z" },
    { value: "units", label: "Most units" },
  ];
  if (canSeePrices) {
    labels.push(
      { value: "price-asc", label: "Price: low to high" },
      { value: "price-desc", label: "Price: high to low" },
    );
  }
  return labels;
}

export const quickChips = [
  { id: "pickup", label: "Pickup", kind: "body", value: "Pickup" },
  { id: "suv", label: "SUV", kind: "body", value: "SUV" },
  { id: "van", label: "Van", kind: "body", value: "Van" },
  { id: "diesel", label: "Diesel", kind: "fuel", value: "Diesel" },
  { id: "4x4", label: "4x4", kind: "drive", value: "4x4" },
  { id: "rhd", label: "RHD", kind: "steer", value: "RHD" },
  { id: "units10", label: "10+ units", kind: "qty", value: "10" },
] as const;

export function quickChipSelected(query: CatalogQuery, chip: (typeof quickChips)[number]) {
  if (chip.kind === "body") return query.bodies.includes(chip.value);
  if (chip.kind === "fuel") return query.fuels.includes(chip.value);
  if (chip.kind === "drive") return query.drives.includes(chip.value);
  if (chip.kind === "steer") return query.steer === "RHD";
  return query.qty.includes(10);
}

export function toggleQuickChip(query: CatalogQuery, chip: (typeof quickChips)[number]): CatalogQuery {
  if (chip.kind === "body") return { ...query, bodies: toggle(query.bodies, chip.value) };
  if (chip.kind === "fuel") return { ...query, fuels: toggle(query.fuels, chip.value) };
  if (chip.kind === "drive") return { ...query, drives: toggle(query.drives, chip.value) };
  if (chip.kind === "steer") return { ...query, steer: query.steer === "RHD" ? "" : "RHD" };
  return { ...query, qty: toggleNumber(query.qty, 10) };
}

export function activeChips(query: CatalogQuery): ActiveChip[] {
  const chips: ActiveChip[] = [];
  if (query.q) chips.push({ id: "q", label: `Search: ${query.q}`, remove: (current) => ({ ...current, q: "" }) });
  if (query.make) {
    chips.push({
      id: "make",
      label: query.make,
      remove: (current) => ({ ...current, make: "", model: "", trim: "" }),
    });
  }
  if (query.model) {
    chips.push({
      id: "model",
      label: query.model,
      remove: (current) => ({ ...current, model: "", trim: "" }),
    });
  }
  if (query.trim) chips.push({ id: "trim", label: query.trim, remove: (current) => ({ ...current, trim: "" }) });
  for (const year of query.years) {
    chips.push({
      id: `year-${year}`,
      label: String(year),
      remove: (current) => ({ ...current, years: current.years.filter((value) => value !== year) }),
    });
  }
  pushList(chips, query.bodies, "body", (current, value) => ({
    ...current,
    bodies: current.bodies.filter((item) => item !== value),
  }));
  pushList(chips, query.cabs, "cab", (current, value) => ({
    ...current,
    cabs: current.cabs.filter((item) => item !== value),
  }));
  pushList(chips, query.fuels, "fuel", (current, value) => ({
    ...current,
    fuels: current.fuels.filter((item) => item !== value),
  }));
  pushList(chips, query.engines, "engine", (current, value) => ({
    ...current,
    engines: current.engines.filter((item) => item !== value),
  }));
  pushList(chips, query.transmissions, "trans", (current, value) => ({
    ...current,
    transmissions: current.transmissions.filter((item) => item !== value),
  }));
  pushList(chips, query.drives, "drive", (current, value) => ({
    ...current,
    drives: current.drives.filter((item) => item !== value),
  }));
  if (query.steer) {
    chips.push({
      id: "steer",
      label: query.steer,
      remove: (current) => ({ ...current, steer: "" }),
    });
  }
  pushList(chips, query.colors, "color", (current, value) => ({
    ...current,
    colors: current.colors.filter((item) => item !== value),
  }));
  pushList(chips, query.interiors, "interior", (current, value) => ({
    ...current,
    interiors: current.interiors.filter((item) => item !== value),
  }));
  pushList(chips, query.markets, "market", (current, value) => ({
    ...current,
    markets: current.markets.filter((item) => item !== value),
  }));
  pushList(chips, query.emissions, "emission", (current, value) => ({
    ...current,
    emissions: current.emissions.filter((item) => item !== value),
  }));
  for (const qty of query.qty) {
    chips.push({
      id: `qty-${qty}`,
      label: `${qty}+ units`,
      remove: (current) => ({ ...current, qty: current.qty.filter((value) => value !== qty) }),
    });
  }
  if (query.min || query.max) {
    const label = query.min && query.max ? `$${query.min}–$${query.max}` : query.min ? `From $${query.min}` : `Up to $${query.max}`;
    chips.push({
      id: "price",
      label,
      remove: (current) => ({ ...current, min: "", max: "" }),
    });
  }
  return chips;
}

export function vehicleCountLabel(count: number) {
  return count === 1 ? "1 vehicle" : `${count} vehicles`;
}

export function cabChoices() {
  return ["Single", "Double", "Crew"];
}

export { bodyOrder, driveOrder, interiorOrder, marketOrder };

function passes(vehicle: IndexedVehicle, query: CatalogQuery, skip?: Skip) {
  if (query.q && !matchesSearch(vehicle, query.q)) return false;
  if (skip !== "make" && query.make && vehicle.make !== query.make) return false;
  if (skip !== "model" && skip !== "make" && query.model && vehicle.model !== query.model) return false;
  if (skip !== "trim" && skip !== "model" && skip !== "make" && query.trim && vehicle.trim !== query.trim) {
    return false;
  }
  if (skip !== "year" && query.years.length > 0 && !query.years.includes(vehicle.year)) return false;
  if (skip !== "body" && query.bodies.length > 0 && !query.bodies.includes(vehicle.body)) return false;
  if (skip !== "cab" && query.cabs.length > 0 && !query.cabs.includes(vehicle.cabLabel)) return false;
  if (skip !== "fuel" && query.fuels.length > 0 && !query.fuels.includes(vehicle.fuel)) return false;
  if (skip !== "engine" && query.engines.length > 0 && !query.engines.includes(vehicle.engineLabel)) return false;
  if (
    skip !== "transmission" &&
    query.transmissions.length > 0 &&
    !query.transmissions.includes(vehicle.transmissionLabel)
  ) {
    return false;
  }
  if (skip !== "drive" && query.drives.length > 0 && !query.drives.includes(vehicle.driveLabel)) return false;
  if (skip !== "steer" && query.steer && vehicle.steerCode !== query.steer) return false;
  if (skip !== "color" && query.colors.length > 0 && !query.colors.includes(vehicle.colorLabel)) return false;
  if (skip !== "interior" && query.interiors.length > 0 && !query.interiors.includes(vehicle.interiorGroup)) {
    return false;
  }
  if (skip !== "market" && query.markets.length > 0 && !query.markets.includes(vehicle.specMarket)) return false;
  if (skip !== "emission" && query.emissions.length > 0 && !query.emissions.includes(vehicle.emissionLabel)) {
    return false;
  }
  if (skip !== "qty" && query.qty.length > 0 && vehicle.unitsAvailable < Math.min(...query.qty)) return false;
  if (skip !== "price") {
    const min = query.min === "" ? null : Number(query.min);
    const max = query.max === "" ? null : Number(query.max);
    if (min != null && (vehicle.priceUsd == null || vehicle.priceUsd < min)) return false;
    if (max != null && (vehicle.priceUsd == null || vehicle.priceUsd > max)) return false;
  }
  return true;
}

function matchesSearch(vehicle: IndexedVehicle, q: string) {
  const haystack = `${vehicle.make} ${vehicle.model} ${vehicle.trim}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function compareVehicles(a: IndexedVehicle, b: IndexedVehicle, sort: SortKey) {
  if (sort === "newest") return b.year - a.year || a.make.localeCompare(b.make) || a.model.localeCompare(b.model);
  if (sort === "oldest") return a.year - b.year || a.make.localeCompare(b.make) || a.model.localeCompare(b.model);
  if (sort === "make") return a.make.localeCompare(b.make) || a.model.localeCompare(b.model) || b.year - a.year;
  if (sort === "units") return b.unitsAvailable - a.unitsAvailable || a.make.localeCompare(b.make);
  if (sort === "price-asc" || sort === "price-desc") {
    if (a.priceUsd == null && b.priceUsd == null) return a.make.localeCompare(b.make);
    if (a.priceUsd == null) return 1;
    if (b.priceUsd == null) return -1;
    return sort === "price-asc" ? a.priceUsd - b.priceUsd : b.priceUsd - a.priceUsd;
  }
  return 0;
}

function pushList(
  chips: ActiveChip[],
  values: string[],
  prefix: string,
  remove: (query: CatalogQuery, value: string) => CatalogQuery,
) {
  for (const value of values) {
    chips.push({
      id: `${prefix}-${value}`,
      label: value,
      remove: (current) => remove(current, value),
    });
  }
}

function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function toggleNumber(values: number[], value: number) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function textList(value: string | null) {
  if (!value) return [];
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))].slice(0, 40);
}

function numberList(value: string | null) {
  return textList(value)
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item));
}

function digits(value: string | null) {
  return (value ?? "").replace(/[^\d]/g, "").slice(0, 8);
}

function parseSort(value: string | null, canSeePrices: boolean): SortKey {
  if (value && sorts.includes(value as SortKey)) {
    const sort = value as SortKey;
    if (!canSeePrices && (sort === "price-asc" || sort === "price-desc")) return "featured";
    return sort;
  }
  return "featured";
}

function setText(params: URLSearchParams, key: string, value: string) {
  if (value) params.set(key, value);
}

function setList(params: URLSearchParams, key: string, values: string[]) {
  if (values.length > 0) params.set(key, values.join(","));
}

function cabLabel(value: string) {
  const normalized = value.trim().toLowerCase();
  if (normalized.startsWith("single")) return "Single";
  if (normalized.startsWith("double")) return "Double";
  if (normalized.startsWith("crew")) return "Crew";
  return "";
}

function engineLabel(value: string) {
  const text = value.trim();
  if (!text) return "";
  if (/^\d+(\.\d+)?$/.test(text)) return `${text}L`;
  return text;
}

function transmissionLabel(value: string) {
  const normalized = value.toLowerCase();
  if (normalized.includes("manual")) return "Manual";
  if (normalized.includes("auto")) return "Automatic";
  return "";
}

function driveLabel(value: string) {
  const normalized = value.toLowerCase().replace(/[\s-]+/g, "");
  if (normalized.includes("4x4") || normalized.includes("4wd")) return "4x4";
  if (normalized.includes("4x2") || normalized.includes("2wd")) return "4x2";
  if (normalized.includes("awd")) return "AWD";
  if (normalized.includes("fwd")) return "FWD";
  if (normalized.includes("rwd")) return "RWD";
  return "";
}

function steerCode(value: string): "" | "LHD" | "RHD" {
  if (/rhd/i.test(value)) return "RHD";
  if (/lhd/i.test(value)) return "LHD";
  return "";
}

function interiorGroup(value: string) {
  const text = value.trim().toLowerCase();
  if (!text) return "";
  if (/brown|beige|tan|bison|wicker|mocha/.test(text)) return "Brown/Beige";
  if (/gray|grey|silver/.test(text)) return "Gray";
  if (/black|ebony/.test(text)) return "Black";
  return "Other";
}

export function emissionStandard(value: string) {
  const text = value.trim();
  if (!text || /^tba$/i.test(text)) return "";
  const normalized = text
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (/\beuro 6 ?b\b|\bstage 6 b\b|\b6b\b/.test(normalized)) return "Euro 6B";
  if (/\beu6d\b|\beuro 6 ?d\b|\b6d\b/.test(normalized)) return "Euro 6D";
  if (/\beu6e\b|\beuro 6 ?e\b/.test(normalized)) return "Euro 6E";
  if (/\beuro 6\.1\b|\beuro 6 1\b/.test(normalized)) return "Euro 6.1";
  if (/\beuro 5\b|\beu5\b/.test(normalized)) return "Euro 5";
  if (/\beuro 4\b/.test(normalized)) return "Euro 4";
  if (/\beuro 3\b/.test(normalized)) return "Euro 3";
  if (/\beuro 2\b/.test(normalized)) return "Euro 2";
  if (/\beuro 0\b/.test(normalized)) return "Euro 0";
  if (/sulev/.test(normalized)) return "SULEV";
  if (/ulev/.test(normalized)) return "ULEV";
  if (/cn6b|\bchina\b/.test(normalized)) return "China CN6b";
  if (/\b50\b/.test(normalized) && /\bstate\b/.test(normalized)) return "US 50-state";
  if (/obd/.test(normalized)) return "US with OBD";
  if (/zero evap/.test(normalized)) return "Zero evaporative";
  if (/\bexport\b/.test(normalized)) return "Export";
  if (/^us emission/.test(normalized)) return "US emissions";
  return text;
}
