"use client";

import { useState } from "react";
import { destinationCountries, destinationRegions } from "@/lib/countries";
import { displayColor, inquiryName, type PublicVehicle } from "@/lib/vehicles";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fieldClass = "h-11 bg-white px-3";

export function QuoteDialog({
  vehicle,
  destination = "",
  open,
  onOpenChange,
}: {
  vehicle: PublicVehicle | null;
  destination?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-dvh max-h-dvh w-full max-w-none translate-none flex-col gap-0 overflow-hidden rounded-none p-0 inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[min(92vh,760px)] sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl">
        <DialogHeader className="shrink-0 px-4 pt-4 pr-12">
          <DialogTitle className="text-lg">Request a quote</DialogTitle>
          <DialogDescription>
            {vehicle
              ? `Quote for ${inquiryName(vehicle)}${displayColor(vehicle.exteriorColor) ? `, ${displayColor(vehicle.exteriorColor)}` : ""}. `
              : ""}
            We reply by email or WhatsApp with availability and pricing.
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto px-4 pt-4 pb-4">
          {vehicle ? (
            <QuoteForm key={`${vehicle.id}:${destination}`} vehicle={vehicle} destination={destination} onOpenChange={onOpenChange} />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function QuoteForm({
  vehicle,
  destination,
  onOpenChange,
}: {
  vehicle: PublicVehicle;
  destination: string;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(
    (destinationCountries as readonly string[]).includes(destination) ? destination : "",
  );
  const [quantity, setQuantity] = useState("1");
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const colorName = displayColor(vehicle.exteriorColor);
  const vehicleLabel = colorName ? `${inquiryName(vehicle)}, ${colorName}` : inquiryName(vehicle);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          destinationCountry: country,
          vehicleId: vehicle.id,
          quantity: Number(quantity),
          comment,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(payload?.error || "We couldn't save the request. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("We couldn't save the request. Please try again or message us on WhatsApp.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-lg bg-emerald-50 px-4 py-4 text-sm text-emerald-950">
        <p className="font-medium">Request received.</p>
        <p className="mt-1">We&apos;ll reply by email or WhatsApp.</p>
        <Button type="button" className="mt-4 h-10 hover:bg-[#9a3412]" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor={`quote-name-${vehicle.id}`}>Name</Label>
        <Input
          id={`quote-name-${vehicle.id}`}
          className={fieldClass}
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`quote-company-${vehicle.id}`}>
          Company <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id={`quote-company-${vehicle.id}`}
          className={fieldClass}
          autoComplete="organization"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={`quote-email-${vehicle.id}`}>Email</Label>
          <Input
            id={`quote-email-${vehicle.id}`}
            type="email"
            className={fieldClass}
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`quote-phone-${vehicle.id}`}>Phone / WhatsApp</Label>
          <Input
            id={`quote-phone-${vehicle.id}`}
            type="tel"
            className={fieldClass}
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`quote-country-${vehicle.id}`}>Destination country</Label>
        <select
          id={`quote-country-${vehicle.id}`}
          required
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <option value="">Select a country</option>
          {destinationRegions.map((region) => (
            <optgroup key={region.id} label={region.label}>
              {region.countries.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="Other">Other</option>
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
        <div className="grid gap-1.5">
          <Label htmlFor={`quote-vehicle-${vehicle.id}`}>Vehicle</Label>
          <Input id={`quote-vehicle-${vehicle.id}`} className={fieldClass} value={vehicleLabel} readOnly />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`quote-quantity-${vehicle.id}`}>Quantity</Label>
          <Input
            id={`quote-quantity-${vehicle.id}`}
            type="number"
            min={1}
            max={20}
            className={fieldClass}
            required
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`quote-comment-${vehicle.id}`}>
          Comment <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id={`quote-comment-${vehicle.id}`}
          className="min-h-24 bg-white px-3 py-2"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>
      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="h-11 hover:bg-[#9a3412]" disabled={pending}>
        {pending ? "Sending…" : "Request a quote"}
      </Button>
    </form>
  );
}
