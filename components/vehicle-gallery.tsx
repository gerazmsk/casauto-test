"use client";

import { useState } from "react";
import { VehiclePhoto } from "@/components/vehicle-photo";
import { cn } from "cn";

export function VehicleGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? "";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <VehiclePhoto src={current} alt={alt} priority />
      {images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto p-3">
          {images.map((image, imageIndex) => (
            <button
              key={`${image}-${imageIndex}`}
              type="button"
              className={cn(
                "size-16 shrink-0 overflow-hidden rounded-md ring-2 ring-offset-2",
                imageIndex === index ? "ring-navy" : "ring-transparent",
              )}
              onClick={() => setIndex(imageIndex)}
              aria-label={`Photo ${imageIndex + 1} of ${images.length}`}
              aria-current={imageIndex === index}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
