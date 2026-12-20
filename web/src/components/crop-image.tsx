"use client";

import { useState } from "react";

import { cn, getCategoryMeta } from "@/lib/client";

export function CropImage({
  src,
  alt,
  category = "other",
  className,
}: {
  src?: string | null;
  alt: string;
  category?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const meta = getCategoryMeta(category);
  const imageSrc = String(src || "").trim();

  if (!imageSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex h-full w-full items-center justify-center bg-gradient-to-br",
          meta.tint,
          className
        )}
      >
        <span className="text-5xl drop-shadow-sm select-none" aria-hidden="true">
          {meta.emoji}
        </span>
      </div>
    );
  }

  return (
    // Plain img keeps user-provided image URLs flexible without domain config.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
