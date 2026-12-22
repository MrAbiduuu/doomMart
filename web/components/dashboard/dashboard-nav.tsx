"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export type DashboardNavItem = {
  label: string;
  href: string;
};

export function DashboardNav({ items }: { items: DashboardNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard menu" className="mt-4 space-y-1">
      {items.map((item) => {
        const exact = pathname === item.href;
        const isOverview = /\/dashboard\/(buyer|seller|admin)$/.test(item.href);
        const nested =
          !isOverview &&
          pathname.startsWith(`${item.href}/`) &&
          !items.some(
            (other) =>
              other.href !== item.href &&
              other.href.length > item.href.length &&
              (pathname === other.href || pathname.startsWith(`${other.href}/`))
          );
        const active = exact || nested;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "block rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-primary/12 text-primary"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
