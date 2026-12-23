"use client";

import { useEffect, useState } from "react";

export const CART_UPDATED_EVENT = "cart:updated";

/** Tells every mounted cart widget to refresh its count. */
export function notifyCartUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}

/** Live cart item count for the signed-in user (0 when signed out). */
export function useCartCount(): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch("/api/cart", { cache: "no-store" });
        if (!response.ok) {
          return;
        }
        const payload = (await response.json()) as { count?: unknown };
        if (active && typeof payload.count === "number") {
          setCount(payload.count);
        }
      } catch {
        // Keep the last known count; the next event retries.
      }
    }

    void load();
    window.addEventListener(CART_UPDATED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(CART_UPDATED_EVENT, load);
    };
  }, []);

  return count;
}
