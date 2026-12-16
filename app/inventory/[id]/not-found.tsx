import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Vehicle not found",
};

export default function VehicleNotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-navy">This vehicle is not in stock.</h1>
      <p className="mt-3 text-muted-foreground">
        It may have been removed from the inventory table. Browse the current Miami list instead.
      </p>
      <Link
        href="/inventory"
        className="mt-8 inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#9a3412]"
      >
        Back to inventory
      </Link>
    </main>
  );
}
