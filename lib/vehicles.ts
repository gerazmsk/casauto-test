import { csvHeaders, parseCsv } from "@/lib/csv";
import { whatsAppHref } from "@/lib/site";

export const requiredColumns = [
  "id",
  "vin",
  "year",
  "make",
  "model",
  "trim",
  "body",
  "engine",
  "fuel",
  "transmission",
  "drivetrain",
  "exterior_color",
  "exterior_color_hex",
  "interior_color",
  "price_usd",
  "price_terms",
  "location",
  "status",
  "units_available",
  "image_url",
  "short_description",
] as const;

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
  priceTerms: string;
  location: string;
  status: string;
  unitsAvailable: number;
  imageUrl: string;
  shortDescription: string;
  isExample: boolean;
};

export type InventoryData = {
  vehicles: PublicVehicle[];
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

export function vehicleWhatsAppHref(vehicle: PublicVehicle) {
  const message = `Hi, I'm interested in ${inquiryName(vehicle)}, ${vehicle.exteriorColor}, stock ID ${vehicle.id}`;
  return whatsAppHref(message);
}

export function swatchColor(hex: string) {
  return hexPattern.test(hex) ? hex : "#D5DAE1";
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
  const vehicles: PublicVehicle[] = [];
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

    seen.add(id);
    vehicles.push({
      id,
      year,
      make,
      model,
      trim: record.trim?.trim() ?? "",
      body: record.body?.trim() ?? "",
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
      status: normalizeStatus(record.status ?? ""),
      unitsAvailable,
      imageUrl: safeImageUrl(record.image_url ?? ""),
      shortDescription: record.short_description?.trim() ?? "",
      isExample: /^(true|yes|1)$/i.test(record.is_example ?? ""),
    });
  });

  return { vehicles, issues };
}

function normalizeStatus(value: string) {
  return value.trim().toLowerCase().replace(/[\s-]+/g, "_");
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
