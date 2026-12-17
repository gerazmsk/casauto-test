"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdvancedFilters, sortOptions } from "@/components/advanced-filters";
import { CartDialog } from "@/components/cart-dialog";
import { useCart } from "@/components/cart-store";
import { QuoteDialog } from "@/components/quote-dialog";
import { SelectionBar } from "@/components/selection-bar";
import { VehicleCard } from "@/components/vehicle-card";
import { guideChips, selectGuideAnswer, VehicleGuide } from "@/components/vehicle-guide";
import { indexVehicle, vehicleCountLabel, type IndexedVehicle } from "@/lib/catalog-filters";
import {
  bodyChoices,
  fuelChoices,
  makeChoices,
  modelChoices,
  parseInventoryView,
  poolBefore,
  resultVehicles,
  viewSearchParams,
  yearChoices,
  type InventoryView,
} from "@/lib/guide";
import type { PublicVehicle } from "@/lib/vehicles";

export function InventoryExplorer({
  vehicles,
  issues,
  signedIn,
}: {
  vehicles: PublicVehicle[];
  issues: string[];
  signedIn: boolean;
}) {
  const indexed = useMemo(() => vehicles.map(indexVehicle), [vehicles]);
  const params = useSearchParams();
  const router = useRouter();
  const view = parseInventoryView(new URLSearchParams(params.toString()), signedIn);
  const [quote, setQuote] = useState<PublicVehicle | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const cart = useCart();
  const [search, setSearch] = useState(view.advanced.q);
  const [seenQuery, setSeenQuery] = useState(view.advanced.q);
  if (view.advanced.q !== seenQuery) {
    setSeenQuery(view.advanced.q);
    setSearch(view.advanced.q);
  }

  const choiceKey = choiceSignature(indexed, view);

  useEffect(() => {
    if (view.step === "results" || view.editing || view.step === 1) return;
    const choices = choicesForStep(indexed, view);
    if (choices.length > 1) return;
    const next = selectGuideAnswer(view, choices[0]?.value ?? "");
    const query = viewSearchParams(next).toString();
    if (query === params.toString()) return;
    replaceView(router, next);
  }, [choiceKey, indexed, params, router, view]);

  function commit(next: InventoryView) {
    replaceView(router, next);
  }

  const advanced = {
    ...view.advanced,
    bodies: view.wizardBody ? [] : view.advanced.bodies,
    trim: view.model ? view.advanced.trim : "",
  };
  const listed = view.step === "results" ? resultVehicles(indexed, { ...view, advanced }) : [];
  const byId = new Map(indexed.map((vehicle) => [vehicle.id, vehicle]));
  const cartVehicles = cart.ids.map((id) => byId.get(id)).filter((vehicle) => vehicle != null);

  return (
    <div>
      <SelectionBar cart={cartVehicles} fallback={listed} destination={view.destination} onOpenCart={() => setCartOpen(true)} />
      {issues.length > 0 ? (
        <p className="mx-auto max-w-6xl px-4 pt-6 text-sm text-muted-foreground sm:px-6">
          {issues.length === 1 ? "1 row" : `${issues.length} rows`} in the inventory table could not be read and {issues.length === 1 ? "is" : "are"} not listed.
        </p>
      ) : null}

      {view.step === "results" ? (
        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {guideChips(view).map((chip) => (
              <button
                key={chip.step}
                type="button"
                onClick={() => commit({ ...view, step: chip.step, editing: true })}
                className="h-9 rounded-full border border-border bg-white px-3 text-sm font-medium text-navy"
              >
                {chip.label}
              </button>
            ))}
            <button type="button" onClick={() => router.replace("/inventory", { scroll: false })} className="h-9 px-2 text-sm font-medium text-navy underline-offset-4 hover:underline">
              Start over
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              value={search}
              onChange={(event) => {
                const q = event.target.value;
                setSearch(q);
                commit({ ...view, advanced: { ...view.advanced, q } });
              }}
              placeholder="Search make, model, or trim"
              aria-label="Search make, model, or trim"
              className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 sm:max-w-sm"
            />
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Sort</span>
              <select
                value={view.advanced.sort}
                onChange={(event) => commit({ ...view, advanced: { ...view.advanced, sort: event.target.value as InventoryView["advanced"]["sort"] } })}
                className="h-11 rounded-lg border border-input bg-white px-3"
              >
                {sortOptions
                  .filter((option) => signedIn || !option.signedIn)
                  .map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
              </select>
            </label>
            <p className="text-sm text-muted-foreground sm:ml-auto">{vehicleCountLabel(listed.length)} available</p>
          </div>
          <AdvancedFilters
            vehicles={poolBefore(indexed, view, "results")}
            query={advanced}
            signedIn={signedIn}
            showBody={!view.wizardBody}
            showTrim={Boolean(view.model)}
            resultCount={listed.length}
            onChange={(next) => commit({ ...view, advanced: { ...view.advanced, ...next, bodies: view.wizardBody ? view.advanced.bodies : next.bodies, trim: view.model ? next.trim : "" } })}
          />
          {listed.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-border bg-white px-6 py-12 text-center">
              <h2 className="text-lg font-semibold text-navy">No vehicles match</h2>
              <p className="mt-2 text-sm text-muted-foreground">Change an answer or clear a filter to see more of the Miami stock.</p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {listed.map((vehicle, index) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  destination={view.destination}
                  priority={index < 3}
                  selected={cart.ids.includes(vehicle.id)}
                  onToggle={cart.toggle}
                  onQuote={setQuote}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <VehicleGuide vehicles={indexed} view={view} onChange={commit} onSkip={() => commit(skipped(view))} />
      )}
      <QuoteDialog vehicle={quote} destination={view.destination} open={quote != null} onOpenChange={(open) => { if (!open) setQuote(null); }} />
      <CartDialog
        open={cartOpen}
        vehicles={cartVehicles}
        destination={view.destination}
        onOpenChange={setCartOpen}
        onRemove={cart.remove}
        onClear={cart.clear}
      />
    </div>
  );
}

function skipped(view: InventoryView): InventoryView {
  return {
    ...view,
    step: "results",
    editing: false,
    destinationSet: true,
    makeSet: true,
    modelSet: view.make !== "",
    wizardBodySet: view.make === "",
    yearSet: true,
    fuelSet: true,
  };
}

function choicesForStep(vehicles: IndexedVehicle[], view: InventoryView) {
  if (view.step === 2) return makeChoices(vehicles);
  if (view.step === 3) return view.make ? modelChoices(vehicles, view.make) : bodyChoices(poolBefore(vehicles, view, 3));
  if (view.step === 4) return yearChoices(poolBefore(vehicles, view, 4));
  if (view.step === 5) return fuelChoices(poolBefore(vehicles, view, 5));
  return [];
}

function choiceSignature(vehicles: IndexedVehicle[], view: InventoryView) {
  if (view.step === "results" || view.editing || view.step === 1) return `hold:${view.step}:${view.editing}`;
  return `${view.step}:${choicesForStep(vehicles, view).map((choice) => choice.value).join("|")}`;
}

function replaceView(router: ReturnType<typeof useRouter>, next: InventoryView) {
  const query = viewSearchParams(next).toString();
  router.replace(query ? `/inventory?${query}` : "/inventory", { scroll: false });
}
