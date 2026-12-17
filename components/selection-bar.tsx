"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, MessageCircle, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generalInquiryMessage, whatsAppHref } from "@/lib/site";
import { inquiryName, type PublicVehicle } from "@/lib/vehicles";

export function SelectionBar({
  cart,
  fallback,
  destination,
  onOpenCart,
}: {
  cart: PublicVehicle[];
  fallback: PublicVehicle[];
  destination: string;
  onOpenCart: () => void;
}) {
  const [pending, setPending] = useState<"xlsx" | "pdf" | "">("");
  const [error, setError] = useState("");
  const source = cart.length > 0 ? cart : fallback;
  const fileLabel = cart.length > 0 ? "the cart" : "the list below";

  async function download(kind: "xlsx" | "pdf") {
    if (source.length === 0) return;
    setPending(kind);
    setError("");
    try {
      const response = await fetch(`/api/selection/specs.${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: source.map((vehicle) => vehicle.id) }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error || "The file could not be prepared.");
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = kind === "pdf" ? "cas-auto-specifications.pdf" : "cas-auto-specifications.xlsx";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("The file could not be prepared.");
    } finally {
      setPending("");
    }
  }

  return (
    <div className="border-b border-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <a
            href={whatsAppHref(marketingMessage(cart, destination))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#128C7E] px-3 text-sm font-medium text-white hover:bg-[#0f7669]"
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp
          </a>
          <Button type="button" variant="outline" className="h-11 bg-white" disabled={source.length === 0 || pending !== ""} onClick={() => void download("xlsx")}>
            <FileSpreadsheet className="size-4" aria-hidden />
            {pending === "xlsx" ? "Preparing…" : "Excel specs"}
          </Button>
          <Button type="button" variant="outline" className="h-11 bg-white" disabled={source.length === 0 || pending !== ""} onClick={() => void download("pdf")}>
            <FileText className="size-4" aria-hidden />
            {pending === "pdf" ? "Preparing…" : "PDF specs"}
          </Button>
          <Button type="button" className="h-11 hover:bg-[#9a3412] sm:ml-auto" onClick={onOpenCart}>
            <ShoppingBag className="size-4" aria-hidden />
            Cart{cart.length > 0 ? ` · ${cart.length}` : ""}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          {source.length === 0
            ? "Check vehicles to build a cart. Excel and PDF use that selection."
            : `Excel and PDF use ${fileLabel} (${source.length === 1 ? "1 vehicle" : `${source.length} vehicles`}).`}
        </p>
        {error ? <p className="text-sm text-red-800">{error}</p> : null}
      </div>
    </div>
  );
}

function marketingMessage(cart: PublicVehicle[], destination: string) {
  if (cart.length === 0) return generalInquiryMessage;
  const names = cart.slice(0, 8).map((vehicle) => inquiryName(vehicle)).join("; ");
  const more = cart.length > 8 ? ` and ${cart.length - 8} more` : "";
  const shipping = destination ? ` Shipping to ${destination}.` : "";
  return `Hi, I'm interested in ${names}${more}.${shipping}`;
}
