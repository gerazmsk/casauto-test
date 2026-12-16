import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { HowItWorks } from "@/components/how-it-works";
import { InventoryExplorer } from "@/components/inventory-explorer";
import { TrustBand } from "@/components/trust-band";
import { getIdentity } from "../../cursor/identity";
import { InventoryError, loadInventory } from "@/lib/inventory";
import { toCatalogVehicle } from "@/lib/vehicles";

export const metadata: Metadata = {
  title: "Inventory",
  description:
    "New vehicles in stock in Miami, ready for export to Latin America and the Caribbean.",
};

export default function InventoryPage() {
  return (
    <main id="main">
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-xs font-medium tracking-[0.16em] text-white/55 uppercase">Miami stock</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
            New vehicles in stock in Miami, ready for export.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
            Pickups and SUVs for dealers and private buyers across Latin America and the Caribbean.
            Prices are EX Miami: the vehicle at our yard, before ocean freight.
          </p>
        </div>
      </section>
      <Suspense fallback={<InventorySkeleton />}>
        <InventoryCatalog />
      </Suspense>
      <HowItWorks />
      <TrustBand />
    </main>
  );
}

async function InventoryCatalog() {
  let vehicles: Awaited<ReturnType<typeof loadInventory>>["vehicles"] = [];
  let issues: string[] = [];
  let message = "";

  try {
    const data = await loadInventory();
    vehicles = data.vehicles;
    issues = data.issues;
  } catch (error) {
    message =
      error instanceof InventoryError
        ? error.message
        : "The inventory table could not be read.";
  }

  if (message) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-6">
          <h2 className="text-lg font-semibold text-red-950">Inventory unavailable</h2>
          <p className="mt-2 text-sm text-red-900">{message}</p>
        </div>
      </div>
    );
  }

  const catalog = vehicles.map(toCatalogVehicle);
  const priced = catalog.some((vehicle) => vehicle.priceUsd != null);
  let canSeePrices = false;
  if (priced) {
    const identity = await getIdentity(await headers());
    canSeePrices = identity.verified && identity.kind === "person";
  }

  return <InventoryExplorer vehicles={catalog} issues={issues} canSeePrices={canSeePrices} />;
}

function InventorySkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="h-28 animate-pulse rounded-xl bg-white" />
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-xl border border-border bg-white">
            <div className="aspect-[16/10] animate-pulse bg-[#e7ebf0]" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-[#e7ebf0]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#e7ebf0]" />
              <div className="h-8 w-1/2 animate-pulse rounded bg-[#e7ebf0]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
