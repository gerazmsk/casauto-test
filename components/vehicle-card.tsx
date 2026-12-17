"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { cn } from "cn";
import {
  displayColor,
  formatUsd,
  inquiryName,
  unitsLabel,
  vehicleTitle,
  vehicleWhatsAppHref,
  type PublicVehicle,
} from "@/lib/vehicles";

const hexPattern = /^#[0-9A-Fa-f]{6}$/;

export function VehicleCard({
  vehicle,
  destination = "",
  priority = false,
  selected = false,
  onToggle,
  onQuote,
}: {
  vehicle: PublicVehicle;
  destination?: string;
  priority?: boolean;
  selected?: boolean;
  onToggle?: (id: string) => void;
  onQuote: (vehicle: PublicVehicle) => void;
}) {
  const { openAuth } = useAuth();
  const params = useSearchParams();
  const title = vehicleTitle(vehicle);
  const trim = vehicle.trim.trim();
  const showTrim = Boolean(trim) && !title.toLowerCase().includes(trim.toLowerCase());
  const rest = [vehicle.engine || vehicle.fuel, vehicle.transmission, vehicle.drivetrain]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");
  const colorName = displayColor(vehicle.exteriorColor);
  const hex = hexPattern.test(vehicle.exteriorColorHex.trim()) ? vehicle.exteriorColorHex.trim() : "";
  const details = params.toString() ? `/inventory/${vehicle.id}?${params.toString()}` : `/inventory/${vehicle.id}`;

  return (
    <article className={cn("group flex h-full flex-col overflow-hidden rounded-xl border bg-white", selected ? "border-navy ring-2 ring-navy" : "border-border")}>
      <div className="relative">
        <label className="absolute top-3 left-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-lg bg-white/95 shadow-sm">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggle?.(vehicle.id)}
            className="size-5 accent-[#C2410C]"
            aria-label={`Add ${title} to cart`}
          />
        </label>
        <VehiclePhoto src={vehicle.imageUrl} alt={inquiryName(vehicle)} priority={priority} />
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
        {colorName ? (
          <p className="mt-4 flex items-center gap-2 text-sm">
            {hex ? (
              <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/15 ring-inset" style={{ backgroundColor: hex }} aria-hidden />
            ) : null}
            <span>{colorName}</span>
          </p>
        ) : null}
        <div className="mt-5">
          {vehicle.priceUsd != null ? (
            <p className="text-3xl font-semibold tracking-tight text-navy tabular-nums">{formatUsd(vehicle.priceUsd)}</p>
          ) : vehicle.hasPrice ? (
            <button type="button" onClick={() => openAuth("price")} className="text-left text-lg font-semibold text-navy underline-offset-4 hover:underline">
              Sign in to view price
            </button>
          ) : (
            <p className="text-2xl font-semibold tracking-tight text-navy">Price on request</p>
          )}
          <p className="mt-3 text-sm text-foreground/80">Location: Miami</p>
          <p className="text-sm text-muted-foreground">{unitsLabel(vehicle.unitsAvailable)}</p>
        </div>
        <div className="mt-auto grid gap-2 pt-5">
          <Button type="button" className="h-11 hover:bg-[#9a3412]" onClick={() => onQuote(vehicle)}>
            Request a quote
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <a href={vehicleWhatsAppHref(vehicle, destination)} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline" }), "h-10")}>
              <MessageCircle className="size-4 text-[#128C7E]" aria-hidden />
              WhatsApp
            </a>
            <Link href={details} className={cn(buttonVariants({ variant: "outline" }), "h-10")}>
              View details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
