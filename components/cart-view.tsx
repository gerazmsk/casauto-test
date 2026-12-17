"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useCart } from "@/components/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { destinationCountries, destinationRegions } from "@/lib/countries";
import { selectionWhatsAppHref } from "@/lib/inquiry-text";
import { displayColor, specLine, unitsLabel, vehicleTitle, type PublicVehicle } from "@/lib/vehicles";

export function CartView({
  vehicles,
  destination,
}: {
  vehicles: PublicVehicle[];
  destination: string;
}) {
  const cart = useCart();
  const byId = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const lines = cart.ids.map((id) => byId.get(id)).filter((vehicle) => vehicle != null);
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:py-12">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-navy">Cart</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {lines.length === 0
                ? "No vehicles yet."
                : lines.length === 1
                  ? "1 vehicle ready to send to a sales rep."
                  : `${lines.length} vehicles ready to send to a sales rep.`}
            </p>
          </div>
          {lines.length > 0 ? (
            <Button type="button" variant="outline" className="h-11 bg-white" onClick={cart.clear}>
              Clear cart
            </Button>
          ) : null}
        </div>

        {lines.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-white p-8">
            <p className="text-sm text-muted-foreground">
              Open a vehicle and choose Add to cart, or select several from the catalog.
            </p>
            <Link
              href="/inventory"
              className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#9a3412]"
            >
              Browse inventory
            </Link>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
            {lines.map((vehicle) => {
              const color = displayColor(vehicle.exteriorColor);
              return (
                <li key={vehicle.id} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                  <Link href={`/inventory/${vehicle.id}`} className="size-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-24">
                    {vehicle.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={vehicle.imageUrl} alt="" className="size-full object-cover" />
                    ) : null}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/inventory/${vehicle.id}`} className="font-semibold text-navy hover:underline">
                      {vehicleTitle(vehicle)}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">{specLine(vehicle)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[color, "Location: Miami", unitsLabel(vehicle.unitsAvailable)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Button type="button" variant="ghost" className="h-11 shrink-0" onClick={() => cart.remove(vehicle.id)}>
                    Remove
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside className="h-fit rounded-xl border border-border bg-white p-4 sm:p-5 lg:sticky lg:top-24">
        {sent ? (
          <p className="text-sm leading-relaxed text-navy">
            The request is with a sales rep. They will reply with availability and the next step.
          </p>
        ) : lines.length === 0 ? (
          <p className="text-sm text-muted-foreground">The request form appears when the cart has vehicles.</p>
        ) : (
          <>
            <a
              href={selectionWhatsAppHref(lines, destination)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#128C7E] text-sm font-medium text-white hover:bg-[#0f7669]"
            >
              <MessageCircle className="size-4" aria-hidden />
              WhatsApp this cart
            </a>
            <CartForm
              key={`${lines.map((vehicle) => vehicle.id).join(",")}:${destination}`}
              vehicles={lines}
              destination={destination}
              onSent={() => {
                setSent(true);
                cart.clear();
              }}
            />
          </>
        )}
      </aside>
    </div>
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
