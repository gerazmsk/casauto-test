"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { QuoteDialog } from "@/components/quote-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { vehicleWhatsAppHref, type PublicVehicle } from "@/lib/vehicles";

export function DetailActions({ vehicle }: { vehicle: PublicVehicle }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-6 grid gap-2">
      <Button type="button" className="h-11 hover:bg-[#9a3412]" onClick={() => setOpen(true)}>
        Request a quote
      </Button>
      <a
        href={vehicleWhatsAppHref(vehicle)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants({ variant: "outline" }), "h-11")}
      >
        <MessageCircle className="size-4 text-[#128C7E]" aria-hidden />
        WhatsApp
      </a>
      <QuoteDialog vehicle={vehicle} open={open} onOpenChange={setOpen} />
    </div>
  );
}
