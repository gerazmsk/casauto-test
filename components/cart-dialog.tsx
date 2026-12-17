"use client";

import { useState } from "react";
import { X } from "lucide-react";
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

export function CartDialog({
  open,
  vehicles,
  destination,
  onOpenChange,
  onRemove,
  onClear,
}: {
  open: boolean;
  vehicles: PublicVehicle[];
  destination: string;
  onOpenChange: (open: boolean) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [sent, setSent] = useState(false);
  const [seenOpen, setSeenOpen] = useState(open);
  if (open !== seenOpen) {
    setSeenOpen(open);
    if (!open) setSent(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-dvh max-h-dvh w-full max-w-none translate-none flex-col gap-0 overflow-hidden rounded-none p-0 inset-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[min(92vh,760px)] sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl">
        <DialogHeader className="shrink-0 px-4 pt-4 pr-12">
          <DialogTitle className="text-lg">Cart</DialogTitle>
          <DialogDescription>
            {sent
              ? "The request is with a sales rep. We will reply by email or WhatsApp."
              : vehicles.length === 0
                ? "Check the vehicles you want. They stay here while you keep browsing."
                : `${vehicles.length === 1 ? "1 vehicle" : `${vehicles.length} vehicles`} ready for a sales rep.`}
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto px-4 pt-4 pb-4">
          {sent || vehicles.length === 0 ? null : (
            <ul className="grid gap-2">
              {vehicles.map((vehicle) => (
                <li key={vehicle.id} className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2">
                  <div className="min-w-0">
                    <p className="font-medium text-navy">{inquiryName(vehicle)}</p>
                    <p className="text-sm text-muted-foreground">
                      {[vehicle.trim, displayColor(vehicle.exteriorColor)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <button type="button" className="inline-flex size-11 shrink-0 items-center justify-center" onClick={() => onRemove(vehicle.id)} aria-label={`Remove ${inquiryName(vehicle)}`}>
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!sent && vehicles.length > 0 ? (
            <CartForm
              key={`${vehicles.map((vehicle) => vehicle.id).join(",")}:${destination}`}
              vehicles={vehicles}
              destination={destination}
              onSent={() => {
                setSent(true);
                onClear();
              }}
            />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CartForm({
  vehicles,
  destination,
  onSent,
}: {
  vehicles: PublicVehicle[];
  destination: string;
  onSent: () => void;
}) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(
    (destinationCountries as readonly string[]).includes(destination) ? destination : "",
  );
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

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
          vehicleIds: vehicles.map((vehicle) => vehicle.id),
          quantity: 1,
          comment,
        }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(payload?.error || "The request could not be sent.");
        return;
      }
      onSent();
    } catch {
      setError("The request could not be sent.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="cart-name">Name</Label>
        <Input id="cart-name" required value={name} onChange={(event) => setName(event.target.value)} className="h-11" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cart-company">Company</Label>
        <Input id="cart-company" value={company} onChange={(event) => setCompany(event.target.value)} className="h-11" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cart-email">Email</Label>
        <Input id="cart-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cart-phone">Phone / WhatsApp</Label>
        <Input id="cart-phone" type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} className="h-11" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="cart-country">Destination country</Label>
        <select
          id="cart-country"
          required
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm"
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
      <div className="grid gap-1.5">
        <Label htmlFor="cart-comment">Comment</Label>
        <Textarea id="cart-comment" value={comment} onChange={(event) => setComment(event.target.value)} />
      </div>
      {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p> : null}
      <Button type="submit" className="h-11 hover:bg-[#9a3412]" disabled={pending}>
        {pending ? "Sending…" : "Send request to sales rep"}
      </Button>
    </form>
  );
}
