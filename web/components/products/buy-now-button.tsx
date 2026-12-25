"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export function BuyNowButton({ productName, productId }: { productName: string; productId: string }) {
  return (
    <Link
      href={`/payments?productId=${encodeURIComponent(productId)}`}
      aria-label={`Buy ${productName}`}
      className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold whitespace-nowrap text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      Buy Now
    </Link>
  );
}
