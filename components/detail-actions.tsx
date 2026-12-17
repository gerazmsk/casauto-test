"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileSpreadsheet, FileText, Lock, MessageCircle, ShoppingBag } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { useCart } from "@/components/cart-store";
import { QuoteDialog } from "@/components/quote-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { formatUsd, unitsLabel, vehicleWhatsAppHref, type PublicVehicle } from "@/lib/vehicles";

export function DetailActions({ vehicle }: { vehicle: PublicVehicle }) {
  const [open, setOpen] = useState(false);
  const params = useSearchParams();
  const destination = params.get("to") ?? "";
  const { email, openAuth } = useAuth();
  const signedIn = Boolean(email);
  const cart = useCart();
  const inCart = cart.ids.includes(vehicle.id);

  return (
    <div className="mt-6">
      {vehicle.priceUsd != null ? (
        <p className="text-4xl font-semibold tracking-tight text-navy tabular-nums">{formatUsd(vehicle.priceUsd)}</p>
      ) : vehicle.hasPrice ? (
        <button type="button" onClick={() => openAuth("price")} className="text-left text-lg font-semibold text-navy underline-offset-4 hover:underline">
          Sign in to view price
        </button>
      ) : (
        <p className="text-3xl font-semibold tracking-tight text-navy">Price on request</p>
      )}
      <p className="mt-3 text-sm text-foreground/80">Location: Miami</p>
      <p className="text-sm text-muted-foreground">{unitsLabel(vehicle.unitsAvailable)}</p>
      <div className="mt-6 grid gap-2">
        <Button type="button" className="h-11 hover:bg-[#9a3412]" onClick={() => cart.toggle(vehicle.id)}>
          <ShoppingBag className="size-4" aria-hidden />
          {inCart ? "Remove from cart" : "Add to cart"}
        </Button>
        <Button type="button" variant="outline" className="h-11 bg-white" onClick={() => setOpen(true)}>
          Request a quote
        </Button>
        <a href={vehicleWhatsAppHref(vehicle, destination)} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
          <MessageCircle className="size-4 text-[#128C7E]" aria-hidden />
          WhatsApp
        </a>
        <div className="grid grid-cols-2 gap-2">
          <DownloadLink signedIn={signedIn} href={`/api/vehicles/${vehicle.id}/photos.pdf`} label="Photos PDF" icon="pdf" onLocked={() => openAuth("download")} />
          <DownloadLink signedIn={signedIn} href={`/api/vehicles/${vehicle.id}/spec.xlsx`} label="Spec-sheet" icon="sheet" onLocked={() => openAuth("download")} />
        </div>
      </div>
      <QuoteDialog vehicle={vehicle} destination={destination} open={open} onOpenChange={setOpen} />
    </div>
  );
}

function DownloadLink({
  signedIn,
  href,
  label,
  icon,
  onLocked,
}: {
  signedIn: boolean;
  href: string;
  label: string;
  icon: "pdf" | "sheet";
  onLocked: () => void;
}) {
  const glyph = icon === "pdf" ? <FileText className="size-4" aria-hidden /> : <FileSpreadsheet className="size-4" aria-hidden />;
  if (!signedIn) {
    return (
      <Button type="button" variant="outline" className="h-11" onClick={onLocked}>
        <Lock className="size-4" aria-hidden />
        {label}
      </Button>
    );
  }
  return (
    <a href={href} className={cn(buttonVariants({ variant: "outline" }), "h-11")}>
      {glyph}
      {label}
    </a>
  );
}
