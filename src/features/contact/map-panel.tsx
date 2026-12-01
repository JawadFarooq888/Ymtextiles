"use client";

import { useState } from "react";
import { MapPinIcon } from "lucide-react";

/**
 * Google Map of the shop address. It loads only when asked for, so Google sets no
 * cookies on visitors who don't want the map.
 */
export function MapPanel({ address, storeName }: { address: string; storeName: string }) {
  const [shown, setShown] = useState(false);
  const query = encodeURIComponent(address.replace(/\s+/g, " "));

  return (
    <div className="relative min-h-72 flex-1 overflow-hidden rounded-xl bg-brand-mist">
      {shown ? (
        <iframe
          title={`Map showing ${storeName}`}
          src={`https://www.google.com/maps?q=${query}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <MapPinIcon className="size-8 text-primary" aria-hidden />
          <button type="button" onClick={() => setShown(true)} className="btn-solid">
            Show map
          </button>
          <p className="font-sans text-xs text-muted-foreground">
            The map is provided by Google, which may set cookies.
          </p>
        </div>
      )}
    </div>
  );
}
