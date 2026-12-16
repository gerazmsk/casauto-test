import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { cn } from "cn";
import {
  displayColor,
  formatUsd,
  inquiryName,
  shortStatus,
  statusExplanation,
  statusTone,
  swatchColor,
  vehicleTitle,
  visibleMarket,
  vehicleWhatsAppHref,
  type PublicVehicle,
} from "@/lib/vehicles";

export function VehicleCard({
  vehicle,
  priority = false,
  onQuote,
}: {
  vehicle: PublicVehicle;
  priority?: boolean;
  onQuote: (vehicle: PublicVehicle) => void;
}) {
  const title = vehicleTitle(vehicle);
  const trim = vehicle.trim.trim();
  const showTrim = Boolean(trim) && !title.toLowerCase().includes(trim.toLowerCase());
  const rest = [
    vehicle.engine || vehicle.fuel,
    vehicle.transmission,
    vehicle.drivetrain,
    /^rhd$/i.test(vehicle.steering) ? "Right-hand drive" : "",
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");
  const colorName = displayColor(vehicle.exteriorColor);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white">
      <div className="relative overflow-hidden">
        <VehiclePhoto src={vehicle.imageUrl} alt={inquiryName(vehicle)} priority={priority} />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          {vehicle.isExample ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium tracking-wide text-navy uppercase">
              Example
            </span>
          ) : (
            <span />
          )}
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
              statusTone(vehicle.status),
            )}
          >
            {shortStatus(vehicle.status)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-xl font-semibold tracking-tight text-navy">{title}</h2>
        {showTrim || rest ? (
          <p className="mt-1.5 text-sm leading-relaxed">
            {showTrim ? <span className="font-medium text-navy">{trim}</span> : null}
            {showTrim && rest ? <span className="text-muted-foreground"> · </span> : null}
            {rest ? <span className="text-muted-foreground">{rest}</span> : null}
          </p>
        ) : null}

        {visibleMarket(vehicle.specMarket) ? (
          <p className="mt-2 text-sm text-muted-foreground">{vehicle.specMarket} spec</p>
        ) : null}

        {colorName ? (
          <p className="mt-4 flex items-center gap-2 text-sm">
            <span
              className="size-3.5 shrink-0 rounded-full ring-1 ring-black/15 ring-inset"
              style={{ backgroundColor: swatchColor(vehicle.exteriorColorHex, vehicle.exteriorColor) }}
              aria-hidden
            />
            <span>{colorName}</span>
          </p>
        ) : null}

        <div className="mt-5">
          {vehicle.priceUsd == null ? (
            <p className="text-2xl font-semibold tracking-tight text-navy">Price on request</p>
          ) : (
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-3xl font-semibold tracking-tight text-navy tabular-nums">
                {formatUsd(vehicle.priceUsd)}
              </span>
              {vehicle.priceTerms ? (
                <span className="text-sm text-muted-foreground">{vehicle.priceTerms}</span>
              ) : null}
            </p>
          )}
          <p className={cn("mt-3 rounded-lg px-3 py-2 text-sm leading-snug", statusTone(vehicle.status))}>
            {statusExplanation(vehicle)}
          </p>
        </div>

        <div className="mt-auto grid gap-2 pt-5">
          <Button type="button" className="h-11 hover:bg-[#9a3412]" onClick={() => onQuote(vehicle)}>
            Request a quote
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={vehicleWhatsAppHref(vehicle)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline" }), "h-10")}
            >
              <MessageCircle className="size-4 text-[#128C7E]" aria-hidden />
              WhatsApp
            </a>
            <Link
              href={`/inventory/${vehicle.id}`}
              className={cn(buttonVariants({ variant: "outline" }), "h-10")}
            >
              View details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
