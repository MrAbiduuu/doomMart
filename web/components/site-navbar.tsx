"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Moon, Search, ShoppingCart, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";

import DoomMartLogo from "@/app/DoomMartLogo.png";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Categories", href: "/#categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Become a Seller", href: "/become-seller" },
] as const;

export function SiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme !== "light";
  const themeLabel = isDark ? "Switch to light theme" : "Switch to dark theme";
  const ThemeIcon = isDark ? Sun : Moon;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/20 bg-background/80 backdrop-blur-md shadow-[0_1px_0_0_rgba(197,163,91,0.14),0_10px_30px_-24px_rgba(0,0,0,0.9)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="DoomMart home"
        >
          <div className="rounded-lg border border-primary/30 bg-secondary/70 p-1 shadow-[0_0_0_1px_rgba(117,201,232,0.08),0_8px_20px_-12px_rgba(197,163,91,0.55)]">
            <Image
              src={DoomMartLogo}
              alt="DoomMart logo"
              width={44}
              height={44}
              priority
              className="h-10 w-10 rounded-md object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-semibold tracking-wide text-foreground transition-colors group-hover:text-primary">
              DoomMart
            </span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase sm:block">
              Digital Marketplace
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-1 lg:flex">
          <Button
            variant="ghost"
            size="icon"
            aria-label={mounted ? themeLabel : "Change color theme"}
            title={mounted ? themeLabel : "Change color theme"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="text-muted-foreground hover:bg-accent hover:text-primary"
          >
            {mounted ? <ThemeIcon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            render={<Link href="/explore" aria-label="Search products" />}
            nativeButton={false}
            className="text-muted-foreground hover:bg-accent hover:text-primary"
          >
            <Search className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            render={<Link href="/cart" aria-label="Cart" />}
            nativeButton={false}
            className="text-muted-foreground hover:bg-accent hover:text-primary"
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
          </Button>
          <div className="mx-1 h-5 w-px bg-primary/20" aria-hidden="true" />
          <Button
            variant="ghost"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="text-foreground/85 hover:bg-accent hover:text-primary"
          >
            Sign In
          </Button>
          <Button
            render={<Link href="/sign-up" />}
            nativeButton={false}
            className="bg-primary text-primary-foreground shadow-[0_8px_20px_-12px_rgba(197,163,91,0.85)] hover:bg-primary/90"
          >
            Get Started
          </Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          "border-t border-primary/20 bg-background/96 backdrop-blur-md lg:hidden",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-3 flex items-center gap-2 border-t border-primary/20 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              aria-label={mounted ? themeLabel : "Change color theme"}
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              {mounted ? <ThemeIcon className="size-4" aria-hidden="true" data-icon="inline-start" /> : <Sun className="size-4" aria-hidden="true" data-icon="inline-start" />}
              {mounted ? (isDark ? "Light theme" : "Dark theme") : "Theme"}
            </Button>
            <Button
              variant="outline"
              render={<Link href="/explore" aria-label="Search products" />}
              nativeButton={false}
              className="flex-1"
              onClick={() => setMobileOpen(false)}
            >
              <Search className="size-4" aria-hidden="true" data-icon="inline-start" />
              Search
            </Button>
            <Button
              variant="outline"
              render={<Link href="/cart" aria-label="Cart" />}
              nativeButton={false}
              className="flex-1"
              onClick={() => setMobileOpen(false)}
            >
              <ShoppingCart className="size-4" aria-hidden="true" data-icon="inline-start" />
              Cart
            </Button>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <Button
              variant="outline"
              render={<Link href="/sign-in" />}
              nativeButton={false}
              className="w-full justify-center"
              onClick={() => setMobileOpen(false)}
            >
              Sign In
            </Button>
            <Button
              render={<Link href="/sign-up" />}
              nativeButton={false}
              className="w-full justify-center"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
