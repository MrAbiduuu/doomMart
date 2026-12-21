"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

import DoomMartLogo from "@/app/DoomMartLogo.png";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Explore Products", href: "/explore" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Become a Seller", href: "/become-seller" },
  { label: "Demo Accounts", href: "/demo-accounts" },
] as const;

export function SiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="PixelMart home"
        >
          <Image
            src={DoomMartLogo}
            alt="DoomMart logo"
            width={40}
            height={40}
            priority
            className="h-10 w-10 rounded-md object-contain"
          />
          <span className="text-lg font-semibold tracking-wide text-foreground">
            PixelMart
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button
            variant="ghost"
            render={<Link href="/sign-in" />}
            nativeButton={false}
            className="text-muted-foreground hover:text-foreground"
          >
            Login
          </Button>
          <Button
            render={<Link href="/sign-up" />}
            nativeButton={false}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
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
          "border-t border-border/60 bg-background lg:hidden",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <nav
          className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          aria-label="Mobile navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-3 flex flex-col gap-2 border-t border-border/60 pt-4">
            <Button
              variant="outline"
              render={<Link href="/sign-in" />}
              nativeButton={false}
              className="w-full justify-center"
              onClick={() => setMobileOpen(false)}
            >
              Login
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
