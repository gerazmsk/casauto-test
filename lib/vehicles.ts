import { csvHeaders, parseCsv } from "@/lib/csv";
import { whatsAppHref } from "@/lib/site";

export const requiredColumns = ["id", "year", "make", "model"] as const;

export type PublicVehicle = {
  id: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  body: string;
  engine: string;
  fuel: string;
  transmission: string;
  drivetrain: string;
  exteriorColor: string;
  exteriorColorHex: string;
  interiorColor: string;
  priceUsd: number | null;
  hasPrice: boolean;
  priceTerms: string;
  location: string;
  status: string;
  unitsAvailable: number;
  imageUrl: string;
  shortDescription: string;
  isExample: boolean;
  steering: string;
  specMarket: string;
  cab: string;
  emissions: string;
}

export type VehicleRecord = PublicVehicle & {
  cab: string;
  cylinders: string;
  emissions: string;
  titleType: string;
  equipment: string[];
  gallery: string[];
  fullTitle: string;
  stockNumber: string;
};

export type InventoryData = {
  vehicles: VehicleRecord[];
  issues: string[];
};

const idPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/;
const hexPattern = /^#[0-9A-Fa-f]{6}$/;

export function vehicleTitle(vehicle: Pick<PublicVehicle, "year" | "make" | "model">) {
  const make = vehicle.make.trim();
  const model = vehicle.model.trim();
  const parts = [String(vehicle.year)];
  if (make && !model.toLowerCase().startsWith(make.toLowerCase())) {
    parts.push(make);
  }
  if (model) parts.push(model);
  return parts.join(" ");
}

export function inquiryName(vehicle: PublicVehicle) {
  return [vehicleTitle(vehicle), vehicle.trim.trim()].filter(Boolean).join(" ");
}

export function specLine(vehicle: PublicVehicle) {
  const title = vehicleTitle(vehicle).toLowerCase();
  const trim = vehicle.trim.trim();
  const includeTrim = Boolean(trim) && !title.includes(trim.toLowerCase());
  return [includeTrim ? trim : "", vehicle.engine, vehicle.transmission, vehicle.drivetrain]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function priceLabel(vehicle: Pick<PublicVehicle, "priceUsd" | "priceTerms">) {
  if (vehicle.priceUsd == null) return "Price on request";
  const terms = vehicle.priceTerms.trim();
  return terms ? `${formatUsd(vehicle.priceUsd)} ${terms}` : formatUsd(vehicle.priceUsd);
}

const shortStatusLabels: Record<string, string> = {
  available: "Available",
  on_hold: "On hold",
  in_transit: "In transit",
  sold: "Sold",
};

export function shortStatus(status: string) {
  return shortStatusLabels[status] ?? humanize(status || "Status not set");
}

export function statusExplanation(vehicle: Pick<PublicVehicle, "status" | "location" | "unitsAvailable">) {
    if (vehicle.status === "available") {
    const place = vehicle.location.trim() || "stock";
    if (vehicle.unitsAvailable >= 20) return `Available in ${place} · Multiple units`;
    const count = vehicle.unitsAvailable;
    const unit = count === 1 ? "unit" : "units";
    return `Available in ${place} · ${count} ${unit}`;
  }
  if (vehicle.status === "on_hold") {
    return "Reserved for another buyer — ask about similar units";
  }
  if (vehicle.status === "in_transit") return "Arriving soon";
  if (vehicle.status === "sold") return "Sold";
  if (!vehicle.status) return "Status not set";
  return shortStatus(vehicle.status);
}

export function statusTone(status: string) {
  if (status === "available") return "bg-emerald-50 text-emerald-900 ring-emerald-200";
  if (status === "on_hold") return "bg-amber-50 text-amber-950 ring-amber-200";
  if (status === "in_transit") return "bg-sky-50 text-sky-950 ring-sky-200";
  if (status === "sold") return "bg-neutral-100 text-neutral-600 ring-neutral-200";
  return "bg-white text-foreground ring-border";
}

export function unitsLabel(count: number) {
  if (count >= 20) return "Multiple units available";
  return count === 1 ? "1 unit available" : `${count} units available`;
}

export function vehicleWhatsAppHref(vehicle: PublicVehicle, destination = "") {
  const color = displayColor(vehicle.exteriorColor);
  const subject = color ? `${inquiryName(vehicle)}, ${color}` : inquiryName(vehicle);
  const shipping = destination ? ` (shipping to ${destination})` : "";
  const message = `Hi, I'm interested in ${subject}${shipping}, stock ID ${vehicle.id}`;
  return whatsAppHref(message);
}

const colorHints: Array<[RegExp, string]> = [
  [/\bblack\b|\bebon/i, "#1C1C1C"],
  [/\bwhite\b|\bpearl\b|\bivory/i, "#F3F4F6"],
  [/\b(gray|grey|silver|granite|graphite|anvil|charcoal)\b/i, "#8B919A"],
  [/\bred\b|\bcrimson|\bruby|\bburgund/i, "#B42318"],
  [/\bblue\b|\bnavy\b/i, "#1D4E89"],
  [/\bgreen\b/i, "#2F6B4F"],
  [/\borange\b/i, "#E06A1F"],
  [/\b(yellow|gold|bronze|beige|sand|tan|champagne)\b/i, "#C4A15A"],
  [/\bbrown\b|\bmocha|\bcoffee/i, "#6B4F3A"],
  [/\bpurple\b|\bviolet/i, "#5C4B8A"],
];

export function displayColor(value: string) {
  const text = value.trim();
  if (!text) return "";
  const letters = text.replace(/[^A-Za-z]/g, "");
  const uniform = letters === letters.toLowerCase() || letters === letters.toUpperCase();
  if (!uniform) return text;
  return text.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

export function swatchColor(hex: string, name = "") {
  const normalized = hex.trim();
  if (hexPattern.test(normalized)) return normalized;
  if (!name.includes("/")) {
    for (const [pattern, color] of colorHints) {
      if (pattern.test(name)) return color;
    }
  }
  return "#D5DAE1";
}

export function steeringLabel(value: string) {
  if (/^lhd$/i.test(value.trim())) return "Left-hand drive";
  if (/^rhd$/i.test(value.trim())) return "Right-hand drive";
  return value.trim();
}

export function toCatalogVehicle(vehicle: VehicleRecord, signedIn: boolean): PublicVehicle {
  return {
    id: vehicle.id,
    year: vehicle.year,
    make: vehicle.make,
    model: vehicle.model,
    trim: vehicle.trim,
    body: vehicle.body,
    engine: vehicle.engine,
    fuel: vehicle.fuel,
    transmission: vehicle.transmission,
    drivetrain: vehicle.drivetrain,
    exteriorColor: vehicle.exteriorColor,
    exteriorColorHex: vehicle.exteriorColorHex,
    interiorColor: vehicle.interiorColor,
    priceUsd: signedIn ? vehicle.priceUsd : null,
    hasPrice: vehicle.priceUsd != null,
    priceTerms: vehicle.priceTerms,
    location: vehicle.location,
    status: vehicle.status,
    unitsAvailable: vehicle.unitsAvailable,
    imageUrl: vehicle.imageUrl,
    shortDescription: vehicle.shortDescription,
    isExample: vehicle.isExample,
    steering: vehicle.steering,
    specMarket: vehicle.specMarket,
    cab: vehicle.cab,
    emissions: vehicle.emissions,
  };
}

export function parseInventory(csv: string): InventoryData {
  if (!csv.trim()) {
    throw new Error("data/inventory.csv is empty.");
  }

  const headers = csvHeaders(csv);
  const missing = requiredColumns.filter((column) => !headers.includes(column));
  if (missing.length > 0) {
    throw new Error(
      `data/inventory.csv is missing required columns: ${missing.join(", ")}.`,
    );
  }

  const records = parseCsv(csv);
  const vehicles: VehicleRecord[] = [];
  const issues: string[] = [];
  const seen = new Set<string>();

  records.forEach((record, index) => {
    const rowNumber = index + 2;
    const id = record.id?.trim() ?? "";
    if (!id) {
      issues.push(`Row ${rowNumber} was skipped because it has no id.`);
      return;
    }
    if (!idPattern.test(id)) {
      issues.push(
        `Row ${rowNumber} was skipped because its id must use letters, numbers, hyphens, or underscores.`,
      );
      return;
    }
    if (seen.has(id)) {
      issues.push(`Row ${rowNumber} was skipped because id “${id}” is already used.`);
      return;
    }

    const year = Number(record.year);
    const make = record.make?.trim() ?? "";
    const model = record.model?.trim() ?? "";
    if (!Number.isInteger(year) || year < 1980 || year > 2100) {
      issues.push(`Row ${rowNumber} (${id}) was skipped because the year is not valid.`);
      return;
    }
    if (!make || !model) {
      issues.push(`Row ${rowNumber} (${id}) was skipped because make and model are required.`);
      return;
    }

    const priceRaw = (record.price_usd ?? "").replace(/[$,\s]/g, "");
    let priceUsd: number | null = null;
    if (priceRaw !== "") {
      const price = Number(priceRaw);
      if (!Number.isFinite(price) || price < 0) {
        issues.push(`Row ${rowNumber} (${id}) has a price that could not be read, so it shows as price on request.`);
      } else {
        priceUsd = price;
      }
    }

    const unitsRaw = record.units_available?.trim() ?? "";
    const units = unitsRaw === "" ? 0 : Number(unitsRaw);
    const unitsAvailable = Number.isInteger(units) && units >= 0 ? units : 0;
    if (unitsRaw !== "" && unitsAvailable === 0 && units !== 0) {
      issues.push(`Row ${rowNumber} (${id}) has an invalid units_available value, so it shows as 0.`);
    }

    const gallery = galleryUrls(record.gallery_urls ?? "", record.image_url ?? "");
    const marketRaw = record.spec_market?.trim() ?? "";
    const inTransitMarket = /^in[\s_-]*transit$/i.test(marketRaw);

    seen.add(id);
    vehicles.push({
      id,
      year,
      make: displayMake(make),
      model,
      trim: record.trim?.trim() ?? "",
      body: (record.body || record.body_type || "").trim(),
      engine: record.engine?.trim() ?? "",
      fuel: record.fuel?.trim() ?? "",
      transmission: record.transmission?.trim() ?? "",
      drivetrain: record.drivetrain?.trim() ?? "",
      exteriorColor: record.exterior_color?.trim() ?? "",
      exteriorColorHex: record.exterior_color_hex?.trim() ?? "",
      interiorColor: record.interior_color?.trim() ?? "",
      priceUsd,
      priceTerms: record.price_terms?.trim() ?? "",
      location: record.location?.trim() ?? "",
      status: resolveStatus(record.status ?? "", inTransitMarket),
      unitsAvailable,
      imageUrl: gallery[0] ?? "",
      shortDescription: record.short_description?.trim() ?? "",
      isExample: /^(true|yes|1)$/i.test(record.is_example ?? ""),
      steering: record.steering?.trim() ?? "",
      specMarket: marketLabel(marketRaw, inTransitMarket),
      cab: record.cab_type?.trim() ?? "",
      cylinders: record.cylinders?.trim() ?? "",
      emissions: cleanEmission(record.emissions ?? ""),
      titleType: record.title_type?.trim() ?? "",
      equipment: equipmentItems(record.equipment ?? ""),
      gallery,
      fullTitle: record.full_title?.trim() || "",
      stockNumber: record.stock_numbers?.trim() || "",
      hasPrice: priceUsd != null,
    });
  });

  return { vehicles, issues };
}

function normalizeStatus(value: string) {
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function resolveStatus(value: string, inTransitMarket: boolean) {
  const explicit = normalizeStatus(value);
  if (explicit) return explicit;
  if (inTransitMarket) return "in_transit";
  return "available";
}

function cleanEmission(value: string) {
  const text = value.trim();
  if (!text || /^tba$/i.test(text)) return "";
  return text;
}

function marketLabel(value: string, inTransit: boolean) {
  if (inTransit) return "";
  const normalized = value.trim().toLowerCase();
  if (normalized === "united states" || normalized === "usa" || normalized === "us") return "USA";
  if (normalized === "united arab emirates" || normalized === "uae") return "UAE";
  if (normalized === "belgium") return "Belgium";
  if (normalized === "canada") return "Canada";
  if (normalized === "panama") return "Panama";
  if (normalized === "other") return "Other";
  return value.trim();
}

export function visibleMarket(value: string) {
  return Boolean(value) && value !== "Other" && value !== "USA" && value !== "Canada";
}

function displayMake(value: string) {
  if (/^[A-Z]{4,}$/.test(value)) return value[0] + value.slice(1).toLowerCase();
  return value;
}

function equipmentItems(value: string) {
  const parts = value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
  const items: string[] = [];
  let current = "";
  let depth = 0;

  for (const part of parts) {
    current = current ? `${current}, ${part}` : part;
    depth += count(part, "(") - count(part, ")");
    if (depth <= 0) {
      items.push(current);
      current = "";
      depth = 0;
    }
  }
  if (current) items.push(current);
  return items;
}

function count(value: string, character: string) {
  return value.split(character).length - 1;
}

function galleryUrls(galleryField: string, imageField: string) {
  const urls = [...galleryField.split(/\s+/), imageField]
    .map((url) => safeImageUrl(url))
    .filter(Boolean);
  return [...new Set(urls)].slice(0, 8);
}

function safeImageUrl(value: string) {
  const url = value.trim();
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("..")) return url;
  if (url.startsWith("https://")) return url;
  return "";
}

function humanize(value: string) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
