import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/components/cart-view";
import { getSession } from "@/lib/auth";
import { isDestinationCountry } from "@/lib/countries";
import { InventoryError, loadInventory } from "@/lib/inventory";
import { toCatalogVehicle } from "@/lib/vehicles";

export const metadata: Metadata = {
  title: "Cart",
  description: "Vehicles selected for a quote from the Miami inventory.",
};

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  return (
    <main id="main">
      <Suspense fallback={<CartSkeleton />}>
        <CartCatalog searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function CartCatalog({ searchParams }: { searchParams: Promise<{ to?: string }> }) {
  const { to } = await searchParams;
  const destination = to && isDestinationCountry(to) ? to : "";
  let vehicles: ReturnType<typeof toCatalogVehicle>[] = [];
  try {
    const session = await getSession();
    const { vehicles: records } = await loadInventory();
    vehicles = records
      .filter((vehicle) => vehicle.unitsAvailable > 0)
      .map((vehicle) => toCatalogVehicle(vehicle, Boolean(session)));
  } catch (error) {
    if (!(error instanceof InventoryError)) throw error;
  }
  return <CartView vehicles={vehicles} destination={destination} />;
}

function CartSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="h-8 w-24 animate-pulse rounded bg-white" />
      <div className="mt-6 h-28 animate-pulse rounded-xl bg-white" />
    </div>
  );
}
