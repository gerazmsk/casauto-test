"use client";

import { useState } from "react";
import { destinationCountries, popularDestinations } from "@/lib/countries";
import {
  bodyChoices,
  fuelChoices,
  makeChoices,
  modelChoices,
  poolBefore,
  yearChoices,
  type GuideChoice,
  type InventoryView,
} from "@/lib/guide";
import type { IndexedVehicle } from "@/lib/catalog-filters";

export function VehicleGuide({
  vehicles,
  view,
  onChange,
  onSkip,
}: {
  vehicles: IndexedVehicle[];
  view: InventoryView;
  onChange: (next: InventoryView) => void;
  onSkip: () => void;
}) {
  const step = view.step === "results" ? 1 : view.step;
  const pool = poolBefore(vehicles, view, step);
  const choices = choicesFor(vehicles, view, step);

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="font-medium text-navy">Step {step} of 5</p>
        <button type="button" onClick={onSkip} className="font-medium text-navy underline-offset-4 hover:underline">
          Skip to full catalog
        </button>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white">
        <div className="h-full bg-navy" style={{ width: `${(step / 5) * 100}%` }} />
      </div>
      <p className="mt-6 text-sm text-muted-foreground">{pool.length === 1 ? "1 vehicle available" : `${pool.length} vehicles available`}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-navy">{question(step, view)}</h2>

      {step === 1 ? (
        <CountryStep
          onPick={(destination) =>
            onChange({ ...view, destination, destinationSet: true, step: 2, editing: false })
          }
        />
      ) : (
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {choices.map((choice) => (
            <OptionButton key={choice.value} choice={choice} onClick={() => onChange(selectGuideAnswer(view, choice.value))} />
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          className="h-11 px-2 text-sm font-medium text-navy disabled:text-muted-foreground"
          disabled={step === 1}
          onClick={() => onChange({ ...view, step: (step - 1) as 1 | 2 | 3 | 4 | 5, editing: true })}
        >
          Back
        </button>
        {step === 1 ? null : (
          <button
            type="button"
            className="h-11 rounded-lg px-3 text-sm font-medium text-navy underline-offset-4 hover:underline"
            onClick={() => onChange(selectGuideAnswer(view, ""))}
          >
            Any / Skip
          </button>
        )}
      </div>
    </section>
  );
}

function CountryStep({ onPick }: { onPick: (country: string) => void }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = destinationCountries.filter((country) => country.toLowerCase().includes(needle));
  const popular = popularDestinations.filter((country) => matches.includes(country));
  const rest = matches.filter((country) => !(popularDestinations as readonly string[]).includes(country));

  return (
    <div className="mt-6">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search countries"
        aria-label="Search destination countries"
        className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
      />
      {popular.length > 0 && !needle ? (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {popular.map((country) => (
            <button
              key={country}
              type="button"
              onClick={() => onPick(country)}
              className="h-12 rounded-xl border border-border bg-white px-3 text-sm font-medium text-navy hover:border-navy"
            >
              {country}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mt-4 grid max-h-72 gap-2 overflow-y-auto">
        {(needle ? matches : rest).map((country) => (
          <button
            key={country}
            type="button"
            onClick={() => onPick(country)}
            className="flex h-11 items-center rounded-xl border border-border bg-white px-4 text-left text-sm hover:border-navy"
          >
            {country}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPick("")}
          className="h-11 text-left text-sm font-medium text-navy underline-offset-4 hover:underline"
        >
          Any / Skip
        </button>
      </div>
    </div>
  );
}

function OptionButton({ choice, onClick }: { choice: GuideChoice; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14 items-center justify-between rounded-xl border border-border bg-white px-4 text-left hover:border-navy"
    >
      <span className="font-medium text-navy">{choice.label}</span>
      <span className="text-sm tabular-nums text-muted-foreground">{choice.count}</span>
    </button>
  );
}

function question(step: number, view: InventoryView) {
  if (step === 1) return "Where should we ship it?";
  if (step === 2) return "Which make?";
  if (step === 3) return view.make ? "Which model?" : "Which body type?";
  if (step === 4) return "Which year?";
  return "Which fuel?";
}

function choicesFor(vehicles: IndexedVehicle[], view: InventoryView, step: number) {
  if (step === 2) return makeChoices(vehicles);
  if (step === 3) {
    return view.make ? modelChoices(vehicles, view.make) : bodyChoices(poolBefore(vehicles, view, 3));
  }
  if (step === 4) return yearChoices(poolBefore(vehicles, view, 4));
  if (step === 5) return fuelChoices(poolBefore(vehicles, view, 5));
  return [];
}

export function selectGuideAnswer(view: InventoryView, value: string): InventoryView {
  const step = view.step === "results" ? 1 : view.step;
  const next = { ...view, editing: false };
  if (step === 2) {
    next.make = value;
    next.makeSet = true;
    next.model = "";
    next.modelSet = false;
    next.wizardBody = "";
    next.wizardBodySet = false;
    next.step = 3;
  } else if (step === 3) {
    if (view.make) {
      next.model = value;
      next.modelSet = true;
    } else {
      next.wizardBody = value;
      next.wizardBodySet = true;
    }
    next.step = 4;
  } else if (step === 4) {
    next.year = value;
    next.yearSet = true;
    next.step = 5;
  } else if (step === 5) {
    next.fuel = value;
    next.fuelSet = true;
    next.step = "results";
  }
  return next;
}

export function guideChips(view: InventoryView) {
  const third = view.make
    ? view.model || "Any model"
    : view.wizardBody || "Any body";
  const fuel = view.fuel === "Hybrid" ? "Hybrid & PHEV" : view.fuel || "Any fuel";
  return [
    { step: 1 as const, label: view.destination || "Any country" },
    { step: 2 as const, label: view.make || "Any make" },
    { step: 3 as const, label: third },
    { step: 4 as const, label: view.year || "Any year" },
    { step: 5 as const, label: fuel },
  ];
}
