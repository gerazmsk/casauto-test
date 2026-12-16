"use client";

import { useState } from "react";

export function VehiclePhoto({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(!src);

  if (failed) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center bg-[#e7ebf0] px-6 text-center text-sm text-muted-foreground">
        Photo coming soon
      </div>
    );
  }

  return (
    // CSV photos can be local files or any https URL the table points at.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={1600}
      height={1000}
      className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
    />
  );
}
