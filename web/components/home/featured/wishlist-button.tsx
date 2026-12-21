"use client";

import { Heart } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

export function WishlistButton({ productName }: { productName: string }) {
  const [saved, setSaved] = useState(false);

  return (
    <button
      type="button"
      aria-label={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      aria-pressed={saved}
      onClick={() => setSaved((value) => !value)}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-[#071c16]/55 text-[#f1f5f3] backdrop-blur-md transition-all duration-200",
        "hover:scale-105 hover:border-primary/40 hover:bg-[#071c16]/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        saved && "border-primary/40 bg-[#10251e]/90 text-primary"
      )}
    >
      <Heart
        className={cn("size-4 transition-transform duration-200", saved && "scale-110 fill-current")}
        aria-hidden="true"
      />
    </button>
  );
}
