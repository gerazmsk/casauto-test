import type { Metadata } from "next";

export const instant = false;
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailActions } from "@/components/detail-actions";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { InventoryError, loadInventory } from "@/lib/inventory";
import {
  displayColor,
  formatUsd,
  inquiryName,
  shortStatus,
  specLine,
  statusExplanation,
  statusTone,
  steeringLabel,
  swatchColor,
  vehicleTitle,
  visibleMarket,
  type VehicleRecord,
} from "@/lib/vehicles";
import { cn } from "cn";

export async function generateMetadata({
  params,
}: PageProps<"/inventory/[id]">): Promise<Metadata> {
  const { id } = await params;
  try {
    const { vehicles } = await loadInventory();
    const vehicle = vehicles.find((item) => item.id === id);
    if (!vehicle) return { title: "Vehicle not found" };
    return {
      title: vehicleTitle(vehicle),
      description: vehicle.shortDescription || `${vehicleTitle(vehicle)} in stock in Miami.`,
    };
  } catch {
    return { title: "Vehicle" };
  }
}

export default async function VehiclePage({ params }: PageProps<"/inventory/[id]">) {
  const { id } = await params;
  let vehicle: VehicleRecord | undefined;
  let message = "";
  try {
    const data = await loadInventory();
    vehicle = data.vehicles.find((item) => item.id === id);
  } catch (error) {
    message =
      error instanceof InventoryError
        ? error.message
        : "The inventory table could not be read.";
  }

  if (message) {
    return (
      <main id="main" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold">Inventory unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      </main>
    );
  }

  if (!vehicle) notFound();

  const title = vehicleTitle(vehicle);
  const colorName = displayColor(vehicle.exteriorColor);
  const facts = [
    ["Trim", vehicle.trim],
    ["Body", [vehicle.body, vehicle.cab].filter(Boolean).join(" · ")],
    ["Market", visibleMarket(vehicle.specMarket) ? vehicle.specMarket : ""],
    ["Engine", [vehicle.engine, vehicle.cylinders ? `${vehicle.cylinders} cyl.` : ""].filter(Boolean).join(" · ")],
    ["Fuel", vehicle.fuel],
    ["Transmission", vehicle.transmission],
    ["Drivetrain", vehicle.drivetrain],
    ["Steering", steeringLabel(vehicle.steering)],
    ["Emissions", vehicle.emissions],
    ["Exterior", colorName],
    ["Interior", displayColor(vehicle.interiorColor)],
    ["Title", vehicle.titleType],
    ["Location", vehicle.location],
    ["Stock ID", vehicle.id],
  ].filter(([, value]) => value);

  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/inventory" className="text-sm font-medium text-navy hover:underline">
        Back to inventory
      </Link>
      <div className="mt-4 grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <VehicleGallery images={vehicle.gallery} alt={inquiryName(vehicle)} />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {vehicle.isExample ? (
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium tracking-wide text-navy uppercase ring-1 ring-border">
                Example
              </span>
            ) : null}
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset",
                statusTone(vehicle.status),
              )}
            >
              {shortStatus(vehicle.status)}
            </span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-navy sm:text-4xl">{title}</h1>
          {specLine(vehicle) ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{specLine(vehicle)}</p>
          ) : null}
          {visibleMarket(vehicle.specMarket) ? (
            <p className="mt-3 text-sm text-muted-foreground">{vehicle.specMarket} spec</p>
          ) : null}
          {colorName ? (
            <p className="mt-4 flex items-center gap-2 text-sm">
              <span
                className="size-3.5 rounded-full ring-1 ring-black/15 ring-inset"
                style={{ backgroundColor: swatchColor(vehicle.exteriorColorHex, vehicle.exteriorColor) }}
                aria-hidden
              />
              {colorName}
            </p>
          ) : null}
          <div className="mt-6">
            {vehicle.priceUsd == null ? (
              <p className="text-3xl font-semibold tracking-tight text-navy">Price on request</p>
            ) : (
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-4xl font-semibold tracking-tight text-navy tabular-nums">
                  {formatUsd(vehicle.priceUsd)}
                </span>
                {vehicle.priceTerms ? (
                  <span className="text-sm text-muted-foreground">{vehicle.priceTerms}</span>
                ) : null}
              </p>
            )}
            <p className="mt-3 text-sm text-foreground/80">{statusExplanation(vehicle)}</p>
          </div>
          <DetailActions vehicle={vehicle} />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Request a quote for EX Miami pricing and shipping to your port.
          </p>
        </div>
      </div>

      <section className="mt-10 rounded-xl border border-border bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">Specifications</h2>
        {vehicle.shortDescription ? (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {vehicle.shortDescription}
          </p>
        ) : null}
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="border-b border-border pb-3">
              <dt className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {vehicle.equipment.length > 0 ? (
        <section className="mt-6 rounded-xl border border-border bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold tracking-tight">Equipment</h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {vehicle.equipment.map((item, index) => (
              <li key={`${item}-${index}`} className="text-sm leading-relaxed text-foreground/80">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}

