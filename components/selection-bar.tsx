"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, MessageCircle, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { selectionWhatsAppHref } from "@/lib/inquiry-text";
import type { PublicVehicle } from "@/lib/vehicles";

export function SelectionBar({
  selected,
  cartIds,
  destination,
  onAddToCart,
  onClear,
}: {
  selected: PublicVehicle[];
  cartIds: string[];
  destination: string;
  onAddToCart: () => void;
  onClear: () => void;
}) {
  const [pending, setPending] = useState<"xlsx" | "pdf-one" | "pdf-two" | "">("");
  const [error, setError] = useState("");
  if (selected.length === 0) return null;
  const allInCart = selected.every((vehicle) => cartIds.includes(vehicle.id));

  async function download(kind: "xlsx" | "pdf-one" | "pdf-two") {
    setPending(kind);
    setError("");
    const pdf = kind !== "xlsx";
    try {
      const response = await fetch(pdf ? "/api/selection/specs.pdf" : "/api/selection/specs.xlsx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: selected.map((vehicle) => vehicle.id),
          layout: kind === "pdf-two" ? "two" : "one",
        }),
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
      link.download = kind === "pdf-two" ? "cas-auto-selected-2-per-page.pdf" : kind === "pdf-one" ? "cas-auto-selected.pdf" : "cas-auto-selected.xlsx";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("The file could not be prepared.");
    } finally {
      setPending("");
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white shadow-[0_-8px_24px_rgba(14,28,54,0.08)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {selected.length === 1 ? "1 vehicle selected" : `${selected.length} vehicles selected`}
          </p>
          <Button type="button" variant="ghost" className="h-11" onClick={onClear}>
            <X className="size-4" aria-hidden />
            Clear selection
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Button type="button" className="h-11 hover:bg-[#9a3412]" disabled={allInCart} onClick={onAddToCart}>
            <ShoppingBag className="size-4" aria-hidden />
            {allInCart ? "In cart" : "Add to cart"}
          </Button>
          <a
            href={selectionWhatsAppHref(selected, destination)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#128C7E] px-3 text-sm font-medium text-white hover:bg-[#0f7669]"
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp
          </a>
          <Button type="button" variant="outline" className="h-11 bg-white" disabled={pending !== ""} onClick={() => void download("xlsx")}>
            <FileSpreadsheet className="size-4" aria-hidden />
            {pending === "xlsx" ? "Preparing…" : "Download XLS"}
          </Button>
          <Button type="button" variant="outline" className="h-11 bg-white" disabled={pending !== ""} onClick={() => void download("pdf-one")}>
            <FileText className="size-4" aria-hidden />
            {pending === "pdf-one" ? "Preparing…" : selected.length === 1 ? "Download PDF" : "PDF, 1 per page"}
          </Button>
          {selected.length > 1 ? (
            <Button type="button" variant="outline" className="h-11 bg-white" disabled={pending !== ""} onClick={() => void download("pdf-two")}>
              <FileText className="size-4" aria-hidden />
              {pending === "pdf-two" ? "Preparing…" : "PDF, 2 per page"}
            </Button>
          ) : null}
        </div>
        {error ? <p className="text-sm text-red-800">{error}</p> : null}
      </div>
    </div>
  );
}
