"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Moon, Search, Shield, Store, Sun, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Menu as DropdownMenu } from "@base-ui/react/menu";
import { toast } from "sonner";

import { useTheme } from "@/components/theme-provider";

import DoomMartLogo from "@/app/DoomMartLogo.png";
import { CartNavButton } from "@/components/cart/cart-nav-button";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "AI Picks", href: "/ai/recommendations" },
  { label: "Categories", href: "/#categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Become a Seller", href: "/become-seller" },
] as const;

type DemoRole = "admin" | "seller";

const demoAccounts = [
  { role: "admin" as const, label: "Demo Admin", icon: Shield },
  { role: "seller" as const, label: "Demo Seller", icon: Store },
];

export function SiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [demoSignInRole, setDemoSignInRole] = useState<DemoRole | null>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const isDark = (resolvedTheme ?? "dark") !== "light";
  const themeLabel = isDark ? "Switch to light theme" : "Switch to dark theme";
  const ThemeIcon = isDark ? Sun : Moon;
  const user = session?.user;

  async function handleDemoSignIn(role: DemoRole) {
    setDemoSignInRole(role);
    const label = role === "admin" ? "Demo Admin" : "Demo Seller";
    const toastId = toast.loading(`Signing in as ${label}...`);
    try {
      const response = await fetch("/api/demo/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = (await response.json()) as { redirect?: string; error?: string };
      if (!response.ok || !data.redirect) {
        throw new Error(data.error || "Could not sign in to the demo account.");
      }
      setMobileOpen(false);
      toast.success(`Signed in as ${label}.`, { id: toastId });
      router.push(data.redirect);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Demo sign-in failed.", { id: toastId });
    } finally {
      setDemoSignInRole(null);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    const toastId = toast.loading("Logging out...");
    try {
      await authClient.signOut();
      setMobileOpen(false);
      toast.success("Logged out successfully.", { id: toastId });
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Couldn't log you out. Please try again.", { id: toastId });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/20 bg-background/80 backdrop-blur-md shadow-[0_1px_0_0_rgba(197,163,91,0.14),0_10px_30px_-24px_rgba(0,0,0,0.9)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-6">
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

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              className="rounded-md px-2 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-0.5 lg:flex">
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
          <CartNavButton className="text-muted-foreground hover:bg-accent hover:text-primary" />
          <DropdownMenu.Root>
            <DropdownMenu.Trigger className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-accent/70 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-accent/70 data-[popup-open]:text-primary">
              Demo
              <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Positioner sideOffset={8} align="end" className="z-50 outline-none">
                <DropdownMenu.Popup className="min-w-44 origin-[var(--transform-origin)] rounded-lg border border-primary/20 bg-popover p-1 text-popover-foreground shadow-[0_12px_30px_-16px_rgba(0,0,0,0.85)] outline-none transition-[transform,scale,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                  {demoAccounts.map(({ role, label, icon: Icon }) => (
                    <DropdownMenu.Item
                      key={role}
                      onClick={() => void handleDemoSignIn(role)}
                      disabled={demoSignInRole !== null}
                      className="flex cursor-default select-none items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-primary"
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {demoSignInRole === role ? "Signing in..." : label}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Popup>
              </DropdownMenu.Positioner>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
          <div className="mx-0.5 h-5 w-px bg-primary/20" aria-hidden="true" />
          {user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="inline-flex max-w-56 items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-foreground/90 outline-none transition-colors hover:bg-accent/70 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-accent/70 data-[popup-open]:text-primary">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name ? `${user.name} profile` : "User profile"}
                    width={32}
                    height={32}
                    className="size-8 rounded-full border border-primary/30 object-cover"
                  />
                ) : (
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xs font-semibold text-primary">
                    {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-28 truncate">{user.name || user.email || "Account"}</span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Positioner sideOffset={8} align="end" className="z-50 outline-none">
                  <DropdownMenu.Popup className="min-w-44 origin-[var(--transform-origin)] rounded-lg border border-primary/20 bg-popover p-1 text-popover-foreground shadow-[0_12px_30px_-16px_rgba(0,0,0,0.85)] outline-none transition-[transform,scale,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                    <DropdownMenu.Item
                      render={<Link href="/dashboard" />}
                      className="flex cursor-default select-none items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-primary"
                    >
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      Dashboard
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="mx-1 my-1 h-px bg-primary/15" />
                    <DropdownMenu.Item
                      onClick={handleSignOut}
                      disabled={signingOut || isPending}
                      className="flex cursor-default select-none items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-primary"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      {signingOut ? "Signing out..." : "Logout"}
                    </DropdownMenu.Item>
                  </DropdownMenu.Popup>
                </DropdownMenu.Positioner>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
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
              {isDark ? "Light theme" : "Dark theme"}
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
            <CartNavButton
              label="Cart"
              className="flex-1"
              onClick={() => setMobileOpen(false)}
            />
          </div>
          <div className="mt-3 border-t border-primary/20 pt-3">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className="flex w-full items-center justify-between rounded-md border border-primary/20 bg-secondary/30 px-3 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-accent/60">
                <span>Demo accounts</span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Positioner sideOffset={8} align="start" className="z-50 outline-none">
                  <DropdownMenu.Popup className="min-w-[var(--anchor-width)] origin-[var(--transform-origin)] rounded-lg border border-primary/20 bg-popover p-1 text-popover-foreground shadow-[0_12px_30px_-16px_rgba(0,0,0,0.85)] outline-none transition-[transform,scale,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                    {demoAccounts.map(({ role, label, icon: Icon }) => (
                      <DropdownMenu.Item
                        key={role}
                        onClick={() => void handleDemoSignIn(role)}
                        disabled={demoSignInRole !== null}
                        className="flex cursor-default select-none items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-primary"
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        {demoSignInRole === role ? "Signing in..." : label}
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Popup>
                </DropdownMenu.Positioner>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {user ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger className="flex w-full items-center gap-3 rounded-md border border-primary/20 bg-secondary/30 px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-accent/60">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name ? `${user.name} profile` : "User profile"}
                      width={36}
                      height={36}
                      className="size-9 rounded-full border border-primary/30 object-cover"
                    />
                  ) : (
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xs font-semibold text-primary">
                      {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate font-medium">{user.name || user.email || "Account"}</span>
                    <span className="block truncate text-xs text-muted-foreground">Account menu</span>
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Positioner sideOffset={8} align="start" className="z-50 outline-none">
                    <DropdownMenu.Popup className="min-w-[var(--anchor-width)] origin-[var(--transform-origin)] rounded-lg border border-primary/20 bg-popover p-1 text-popover-foreground shadow-[0_12px_30px_-16px_rgba(0,0,0,0.85)] outline-none transition-[transform,scale,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
                      <DropdownMenu.Item
                        render={<Link href="/dashboard" onClick={() => setMobileOpen(false)} />}
                        className="flex cursor-default select-none items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-primary"
                      >
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        Dashboard
                      </DropdownMenu.Item>
                      <DropdownMenu.Separator className="mx-1 my-1 h-px bg-primary/15" />
                      <DropdownMenu.Item
                        onClick={handleSignOut}
                        disabled={signingOut || isPending}
                        className="flex cursor-default select-none items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-primary"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        {signingOut ? "Signing out..." : "Logout"}
                      </DropdownMenu.Item>
                    </DropdownMenu.Popup>
                  </DropdownMenu.Positioner>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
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
