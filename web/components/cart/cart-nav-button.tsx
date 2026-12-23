"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCartCount } from "@/components/cart/use-cart-count";

type CartNavButtonProps = {
  className?: string;
  /** When set, the button shows this label (mobile menu style). */
  label?: string;
  onClick?: () => void;
};

export function CartNavButton({ className, label, onClick }: CartNavButtonProps) {
  const count = useCartCount();
  const badge = count > 0 ? (count > 9 ? "9+" : String(count)) : null;
  const ariaLabel = badge ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart";

  return (
    <Button
      variant={label ? "outline" : "ghost"}
      size={label ? "default" : "icon"}
      render={<Link href="/cart" aria-label={ariaLabel} onClick={onClick} />}
      nativeButton={false}
      className={className}
    >
      {label ? (
        <span className="inline-flex items-center gap-2">
          <ShoppingCart className="size-4" aria-hidden="true" data-icon="inline-start" />
          {label}
          {badge ? (
            <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">
              {badge}
            </span>
          ) : null}
        </span>
      ) : (
        <span className="relative inline-flex">
          <ShoppingCart className="size-4" aria-hidden="true" />
          {badge ? (
            <span className="absolute -top-2 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">
              {badge}
            </span>
          ) : null}
        </span>
      )}
    </Button>
  );
}
