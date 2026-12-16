import "server-only";

import fs from "fs";
import path from "path";
import { isDestinationCountry } from "@/lib/countries";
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

const quotePath = path.join(process.cwd(), "data", "quotes.json");
const maxQuotes = 500;

let chain: Promise<unknown> = Promise.resolve();

export async function saveQuote(input: unknown): Promise<{ ok: true } | { error: string }> {
  const parsed = await validateQuote(input);
  if ("error" in parsed) return parsed;

  const run = chain.then(() => appendQuote(parsed.quote));
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  await run;
  return { ok: true };
}

async function validateQuote(input: unknown): Promise<{ quote: QuoteRecord } | { error: string }> {
  if (!input || typeof input !== "object") return { error: "The form could not be read." };
  const body = input as Record<string, unknown>;

  const name = clean(body.name, 80);
  const company = clean(body.company, 120);
  const email = clean(body.email, 120);
  const phone = clean(body.phone, 40);
  const destinationCountry = clean(body.destinationCountry, 80);
  const vehicleId = clean(body.vehicleId, 80);
  const comment = clean(body.comment, 1000);
  const quantity = Number(body.quantity);

  if (name.length < 2) return { error: "Enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email." };
  if (phone.replace(/\D/g, "").length < 7) return { error: "Enter a phone or WhatsApp number." };
  if (!isDestinationCountry(destinationCountry)) return { error: "Choose a destination country." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return { error: "Enter a quantity from 1 to 20." };
  }

  const { vehicles } = await loadInventory();
  const vehicle = vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) return { error: "That vehicle is no longer in the list. Refresh and try again." };

  return {
    quote: {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      name,
      company,
      email,
      phone,
      destinationCountry,
      vehicleId: vehicle.id,
      vehicleLabel: `${inquiryName(vehicle)}, ${vehicle.exteriorColor}`.replace(/, $/, ""),
      quantity,
      comment,
    },
  };
}

async function appendQuote(quote: QuoteRecord) {
  const existing = readQuotes();
  existing.push(quote);
  const kept = existing.slice(-maxQuotes);
  fs.writeFileSync(quotePath, `${JSON.stringify(kept, null, 2)}\n`, "utf8");
  console.info(`quote received ${quote.id}`);
}

function readQuotes(): QuoteRecord[] {
  if (!fs.existsSync(quotePath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(quotePath, "utf8")) as unknown;
    return Array.isArray(parsed) ? (parsed as QuoteRecord[]) : [];
  } catch {
    throw new Error("Quote log could not be read.");
  }
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, max);
}
