"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LogOut, Menu, Moon, Search, ShoppingCart, Sun, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { useTheme } from "@/components/theme-provider";

import DoomMartLogo from "@/app/DoomMartLogo.png";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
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
  const [signingOut, setSigningOut] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const mounted = typeof window !== "undefined";
  const isDark = (resolvedTheme ?? "dark") !== "light";
  const themeLabel = mounted ? (isDark ? "Switch to light theme" : "Switch to dark theme") : "Change color theme";
  const ThemeIcon = mounted && isDark ? Sun : Moon;
  const user = session?.user;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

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
            aria-label={themeLabel}
            title={themeLabel}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="text-muted-foreground hover:bg-accent hover:text-primary"
          >
            <ThemeIcon className="size-4" aria-hidden="true" />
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
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground/90 transition-colors hover:bg-accent/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Open dashboard"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name ? `${user.name} profile` : "User profile"}
                    width={32}
                    height={32}
                    className="size-8 rounded-full border border-primary/30 object-cover"
                  />
                ) : (
                  <span className="inline-flex size-8 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xs font-semibold text-primary">
                    {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-28 truncate">{user.name || "Account"}</span>
              </Link>
              <Button
                variant="ghost"
                onClick={handleSignOut}
                disabled={signingOut || isPending}
                className="text-foreground/85 hover:bg-accent hover:text-primary"
              >
                <LogOut className="size-4" aria-hidden="true" data-icon="inline-start" />
                {signingOut ? "Signing out..." : "Sign out"}
              </Button>
            </>
          ) : (
            <>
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
            </>
          )}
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
              aria-label={themeLabel}
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              <ThemeIcon className="size-4" aria-hidden="true" data-icon="inline-start" />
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
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-md border border-primary/20 bg-secondary/30 px-3 py-2 text-sm text-foreground hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name ? `${user.name} profile` : "User profile"}
                      width={36}
                      height={36}
                      className="size-9 rounded-full border border-primary/30 object-cover"
                    />
                  ) : (
                    <span className="inline-flex size-9 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xs font-semibold text-primary">
                      {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{user.name || "Account"}</span>
                    <span className="block truncate text-xs text-muted-foreground">Dashboard</span>
                  </span>
                </Link>
                <Button
                  variant="outline"
                  className="w-full justify-center"
                  onClick={handleSignOut}
                  disabled={signingOut || isPending}
                >
                  <LogOut className="size-4" aria-hidden="true" data-icon="inline-start" />
                  {signingOut ? "Signing out..." : "Sign out"}
                </Button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
