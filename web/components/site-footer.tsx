import Image from "next/image";
import Link from "next/link";
import { Globe, Mail, X } from "lucide-react";

import DoomMartLogo from "@/app/DoomMartLogo.png";

const marketplaceLinks = [
  { label: "Explore", href: "/explore" },
  { label: "Categories", href: "/#categories" },
  { label: "Featured Products", href: "/explore?featured=true" },
  { label: "Become a Seller", href: "/become-seller" },
] as const;

const creatorLinks = [
  { label: "Start Selling", href: "/become-seller" },
  { label: "Creator Guide", href: "/about" },
  { label: "Demo Accounts", href: "/demo-accounts" },
] as const;

const supportLinks = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/20 bg-secondary/30 dark:bg-[#061612]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.6fr_0.6fr_0.6fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <div className="rounded-lg border border-primary/30 bg-secondary/70 p-1 shadow-[0_0_0_1px_rgba(117,201,232,0.08)]">
                <Image
                  src={DoomMartLogo}
                  alt="DoomMart logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-md object-contain"
                />
              </div>
              <span className="text-lg font-semibold tracking-wide text-foreground">DoomMart</span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
              A premium digital marketplace for creators and builders. Discover exceptional assets forged for ambitious
              projects.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="DoomMart on X"
                className="inline-flex size-9 items-center justify-center rounded-lg border border-primary/20 bg-secondary/40 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="DoomMart on GitHub"
                className="inline-flex size-9 items-center justify-center rounded-lg border border-primary/20 bg-secondary/40 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Globe className="size-4" aria-hidden="true" />
              </a>
              <a
                href="mailto:hello@doommart.com"
                aria-label="Email DoomMart"
                className="inline-flex size-9 items-center justify-center rounded-lg border border-primary/20 bg-secondary/40 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Marketplace</h3>
            <ul className="mt-4 space-y-3">
              {marketplaceLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Creators</h3>
            <ul className="mt-4 space-y-3">
              {creatorLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Support</h3>
            <ul className="mt-4 space-y-3">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-primary/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} DoomMart. All rights reserved.
          </p>
          <p className="text-xs tracking-wide text-muted-foreground/75">
            Forged for ambitious builders.
          </p>
        </div>
      </div>
    </footer>
  );
}
