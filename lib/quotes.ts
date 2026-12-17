import "server-only";

import { isDestinationCountry } from "@/lib/countries";
import { sql } from "@/lib/db";
import { loadInventory } from "@/lib/inventory";
import { inquiryName } from "@/lib/vehicles";

export type QuoteRecord = {
  id: string;
  createdAt: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  destinationCountry: string;
  vehicleId: string;
  vehicleLabel: string;
  quantity: number;
  comment: string;
};

export async function saveQuote(input: unknown): Promise<{ ok: true } | { error: string }> {
  const parsed = await validateQuote(input);
  if ("error" in parsed) return parsed;
  for (const quote of parsed.quotes) await appendQuote(quote);
  return { ok: true };
}

async function validateQuote(input: unknown): Promise<{ quotes: QuoteRecord[] } | { error: string }> {
  if (!input || typeof input !== "object") return { error: "The form could not be read." };
  const body = input as Record<string, unknown>;

  const name = clean(body.name, 80);
  const company = clean(body.company, 120);
  const email = clean(body.email, 120);
  const phone = clean(body.phone, 40);
  const destinationCountry = clean(body.destinationCountry, 80);
  const comment = clean(body.comment, 1000);
  const cartIds = Array.isArray(body.vehicleIds)
    ? [...new Set(body.vehicleIds.map((id) => clean(id, 80)).filter(Boolean))].slice(0, 30)
    : [];
  const vehicleId = clean(body.vehicleId, 80);
  const quantity = Number(body.quantity);

  if (name.length < 2) return { error: "Enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email." };
  if (phone.replace(/\D/g, "").length < 7) return { error: "Enter a phone or WhatsApp number." };
  if (!isDestinationCountry(destinationCountry)) return { error: "Choose a destination country." };

  const { vehicles } = await loadInventory();
  const ids = cartIds.length > 0 ? cartIds : [vehicleId];
  if (cartIds.length === 0 && (!Number.isInteger(quantity) || quantity < 1 || quantity > 20)) {
    return { error: "Enter a quantity from 1 to 20." };
  }
  if (ids.length === 0 || ids.some((id) => !id)) return { error: "Choose at least one vehicle." };

  const quotes: QuoteRecord[] = [];
  for (const id of ids) {
    const vehicle = vehicles.find((item) => item.id === id && item.unitsAvailable > 0);
    if (!vehicle) return { error: "One of those vehicles is no longer in the list. Refresh and try again." };
    quotes.push({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      name,
      company,
      email,
      phone,
      destinationCountry,
      vehicleId: vehicle.id,
      vehicleLabel: `${inquiryName(vehicle)}, ${vehicle.exteriorColor}`.replace(/, $/, ""),
      quantity: cartIds.length > 0 ? 1 : quantity,
      comment,
    });
  }
  return { quotes };
}

async function appendQuote(quote: QuoteRecord) {
  await sql(
    `insert into quotes (
      id, created_at, name, company, email, phone, destination_country,
      vehicle_id, vehicle_label, quantity, comment
    ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      quote.id,
      quote.createdAt,
      quote.name,
      quote.company,
      quote.email,
      quote.phone,
      quote.destinationCountry,
      quote.vehicleId,
      quote.vehicleLabel,
      quote.quantity,
      quote.comment,
    ],
  );
  console.info(`quote received ${quote.id}`);
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, max);
}
