"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";

export function BuyNowButton({ productName }: { productName: string }) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        onClick={() =>
          setMessage("Checkout isn’t available yet. Payment will be added soon.")
        }
        aria-disabled="true"
        aria-label={`Buy ${productName} (coming soon)`}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground opacity-80 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
      >
        <ShoppingBag className="size-4" aria-hidden="true" />
        Buy Now
      </button>
      {message ? (
        <p className="mt-2 text-xs text-muted-foreground" role="status">
          {message}
        </p>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">Secure checkout coming soon.</p>
      )}
    </div>
  );
}
