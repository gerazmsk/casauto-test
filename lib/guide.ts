import { isDestinationCountry, prefersRhd } from "@/lib/countries";
import {
  applyCatalog,
  bodyOrder,
  emptyCatalogQuery,
  type CatalogQuery,
  type IndexedVehicle,
  type SortKey,
} from "@/lib/catalog-filters";

export type GuideStep = 1 | 2 | 3 | 4 | 5 | "results";

export type GuideChoice = { value: string; label: string; count: number };

export type InventoryView = {
  step: GuideStep;
  editing: boolean;
  destination: string;
  destinationSet: boolean;
  make: string;
  makeSet: boolean;
  model: string;
  modelSet: boolean;
  wizardBody: string;
  wizardBodySet: boolean;
  year: string;
  yearSet: boolean;
  fuel: string;
  fuelSet: boolean;
  advanced: CatalogQuery;
};

const any = "*";
const fuelOrder = [
  { value: "Gasoline", label: "Gasoline" },
  { value: "Diesel", label: "Diesel" },
  { value: "Hybrid", label: "Hybrid & PHEV" },
  { value: "Electric", label: "Electric" },
] as const;

export function parseInventoryView(params: URLSearchParams, signedIn: boolean): InventoryView {
  const advanced = parseAdvanced(params, signedIn);
  const destinationSet = params.has("to");
  const makeSet = params.has("make");
  const modelSet = params.has("model");
  const wizardBodySet = params.has("wbody");
  const yearSet = params.has("year");
  const fuelSet = params.has("fuel");
  const explicit = params.get("step");
  const started = destinationSet || makeSet || modelSet || wizardBodySet || yearSet || fuelSet || hasAdvanced(advanced);
  let step: GuideStep = 1;
  if (explicit === "results" || (!explicit && started)) step = "results";
  else if (explicit === "2" || explicit === "3" || explicit === "4" || explicit === "5") step = Number(explicit) as 2 | 3 | 4 | 5;
  return {
    step,
    editing: params.get("edit") === "1",
    destination: cleanDestination(params.get("to")),
    destinationSet,
    make: cleanAny(params.get("make")),
    makeSet,
    model: cleanAny(params.get("model")),
    modelSet,
    wizardBody: cleanAny(params.get("wbody")),
    wizardBodySet,
    year: cleanAny(params.get("year")),
    yearSet,
    fuel: cleanAny(params.get("fuel")),
    fuelSet,
    advanced,
  };
}

export function viewSearchParams(view: InventoryView): URLSearchParams {
  const params = new URLSearchParams();
  if (view.step !== 1 || view.editing) params.set("step", String(view.step));
  if (view.editing) params.set("edit", "1");
  if (view.destinationSet) params.set("to", view.destination || any);
  if (view.makeSet) params.set("make", view.make || any);
  if (view.modelSet) params.set("model", view.model || any);
  if (view.wizardBodySet) params.set("wbody", view.wizardBody || any);
  if (view.yearSet) params.set("year", view.year || any);
  if (view.fuelSet) params.set("fuel", view.fuel || any);
  copyAdvanced(params, view.advanced);
  return params;
}

export function resultsView(view: InventoryView): InventoryView {
  return {
    ...view,
    step: "results",
    editing: false,
    destinationSet: true,
    makeSet: true,
    modelSet: view.make !== "" ? true : view.modelSet,
    wizardBodySet: view.make === "" ? true : view.wizardBodySet,
    yearSet: true,
    fuelSet: true,
  };
}

export function poolBefore(vehicles: IndexedVehicle[], view: InventoryView, step: GuideStep) {
  return vehicles.filter((vehicle) => matchesGuide(vehicle, view, step));
}

export function resultVehicles(vehicles: IndexedVehicle[], view: InventoryView) {
  const guided = poolBefore(vehicles, view, "results");
  const listed = applyCatalog(guided, { ...view.advanced, q: view.advanced.q });
  if (view.advanced.sort !== "featured" || !prefersRhd(view.destination)) return listed;
  const rhd = listed.filter((vehicle) => vehicle.steerCode === "RHD");
  const other = listed.filter((vehicle) => vehicle.steerCode !== "RHD");
  return [...rhd, ...other];
}

export function makeChoices(vehicles: IndexedVehicle[]): GuideChoice[] {
  return count(vehicles, (vehicle) => vehicle.make);
}

export function modelChoices(vehicles: IndexedVehicle[], make: string): GuideChoice[] {
  return count(
    vehicles.filter((vehicle) => vehicle.make === make),
    (vehicle) => vehicle.model,
  );
}

export function bodyChoices(vehicles: IndexedVehicle[]): GuideChoice[] {
  const counts = count(vehicles, (vehicle) => vehicle.body);
  const rank = new Map(bodyOrder.map((value, index) => [value, index]));
  return counts.sort((a, b) => (rank.get(a.value) ?? 99) - (rank.get(b.value) ?? 99) || a.label.localeCompare(b.label));
}

export function yearChoices(vehicles: IndexedVehicle[]): GuideChoice[] {
  return count(vehicles, (vehicle) => String(vehicle.year)).sort((a, b) => Number(b.value) - Number(a.value));
}

export function fuelChoices(vehicles: IndexedVehicle[]): GuideChoice[] {
  return fuelOrder
    .map((option) => ({
      value: option.value,
      label: option.label,
      count: vehicles.filter((vehicle) => fuelMatches(vehicle.fuel, option.value)).length,
    }))
    .filter((option) => option.count > 0);
}

export function fuelMatches(fuel: string, selected: string) {
  if (selected === "Hybrid") return fuel === "Hybrid" || fuel === "PHEV";
  return fuel === selected;
}

function matchesGuide(vehicle: IndexedVehicle, view: InventoryView, step: GuideStep) {
  const past = (target: GuideStep) => step === "results" || (typeof step === "number" && step > (target as number));
  if (past(2) && view.make) {
    if (vehicle.make !== view.make) return false;
  }
  if (past(3) && view.make && view.model) {
    if (vehicle.model !== view.model) return false;
  }
  if (past(3) && !view.make && view.wizardBody) {
    if (vehicle.body !== view.wizardBody) return false;
  }
  if (past(4) && view.year && vehicle.year !== Number(view.year)) return false;
  if (past(5) && view.fuel && !fuelMatches(vehicle.fuel, view.fuel)) return false;
  return true;
}

function count(vehicles: IndexedVehicle[], valueOf: (vehicle: IndexedVehicle) => string): GuideChoice[] {
  const counts = new Map<string, number>();
  for (const vehicle of vehicles) {
    const value = valueOf(vehicle).trim();
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, itemCount]) => ({ value, label: value, count: itemCount }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function parseAdvanced(params: URLSearchParams, signedIn: boolean): CatalogQuery {
  const sort = parseSort(params.get("sort"), signedIn);
  return {
    ...emptyCatalogQuery,
    q: (params.get("q") ?? "").trim().slice(0, 80),
    trim: params.get("trim") ?? "",
    bodies: list(params.get("body")),
    cabs: list(params.get("cab")).filter((value) => ["Single", "Double", "Crew"].includes(value)),
    engines: list(params.get("engine")),
    transmissions: list(params.get("trans")).filter((value) => value === "Automatic" || value === "Manual"),
    drives: list(params.get("drive")),
    steer: steerValue(params.get("steer")),
    colors: list(params.get("color")),
    interiors: list(params.get("interior")),
    markets: list(params.get("market")).filter((value) => value !== "USA" && value !== "Canada"),
    emissions: list(params.get("emission")),
    qty: list(params.get("qty"))
      .map(Number)
      .filter((value) => value === 5 || value === 10),
    sort,
    min: signedIn ? (params.get("min") ?? "").replace(/[^\d]/g, "") : "",
    max: signedIn ? (params.get("max") ?? "").replace(/[^\d]/g, "") : "",
  };
}

function copyAdvanced(params: URLSearchParams, query: CatalogQuery) {
  set(params, "q", query.q);
  set(params, "trim", query.trim);
  set(params, "body", query.bodies.join(","));
  set(params, "cab", query.cabs.join(","));
  set(params, "engine", query.engines.join(","));
  set(params, "trans", query.transmissions.join(","));
  set(params, "drive", query.drives.join(","));
  set(params, "steer", query.steer);
  set(params, "color", query.colors.join(","));
  set(params, "interior", query.interiors.join(","));
  set(params, "market", query.markets.join(","));
  set(params, "emission", query.emissions.join(","));
  set(params, "qty", query.qty.join(","));
  if (query.sort !== "featured") params.set("sort", query.sort);
  set(params, "min", query.min);
  set(params, "max", query.max);
}

function hasAdvanced(query: CatalogQuery) {
  return Boolean(
    query.q ||
      query.trim ||
      query.bodies.length ||
      query.cabs.length ||
      query.engines.length ||
      query.transmissions.length ||
      query.drives.length ||
      query.steer ||
      query.colors.length ||
      query.interiors.length ||
      query.markets.length ||
      query.emissions.length ||
      query.qty.length ||
      query.min ||
      query.max ||
      query.sort !== "featured",
  );
}

function steerValue(value: string | null): "" | "LHD" | "RHD" {
  return value === "LHD" || value === "RHD" ? value : "";
}

function parseSort(value: string | null, signedIn: boolean): SortKey {
  const allowed: SortKey[] = ["featured", "newest", "oldest", "make", "units"];
  if (signedIn) allowed.push("price-asc", "price-desc");
  return allowed.includes(value as SortKey) ? (value as SortKey) : "featured";
}

function list(value: string | null) {
  if (!value) return [];
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))].slice(0, 40);
}

function cleanAny(value: string | null) {
  if (!value || value === any) return "";
  return value;
}

function cleanDestination(value: string | null) {
  const country = cleanAny(value);
  return isDestinationCountry(country) ? country : "";
}

function set(params: URLSearchParams, key: string, value: string) {
  if (value) params.set(key, value);
}
