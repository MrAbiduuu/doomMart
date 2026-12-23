"use client";

import { BadgeCheck, PackagePlus, Rocket, Store, UserPlus, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account",
    description:
      "Sign up for a free DoomMart account. It takes a minute and gives you access to your dashboard, orders and profile.",
    hint: "Free to join",
  },
  {
    icon: Store,
    title: "Apply to become a seller",
    description:
      "Tell us about your store: its name, what you make, and a short description of the digital products you plan to sell.",
    hint: "One short application",
  },
  {
    icon: BadgeCheck,
    title: "Get reviewed & approved",
    description:
      "Our admin team reviews every application. Once approved, your account is upgraded to the seller role and your seller dashboard unlocks.",
    hint: "Human review",
  },
  {
    icon: PackagePlus,
    title: "Set up your storefront",
    description:
      "Prepare your first product: a clear title, preview images, a fair price, and the files buyers will download after purchase.",
    hint: "Your space, your brand",
  },
  {
    icon: Rocket,
    title: "Publish your products",
    description:
      "Upload your digital products from the seller dashboard. Each product is checked before it goes live in the marketplace.",
    hint: "Quality checked",
  },
  {
    icon: Wallet,
    title: "Go live & get paid",
    description:
      "Once your products are approved, buyers can find and purchase them. Track sales, orders and earnings from your dashboard.",
    hint: "Earn from your craft",
  },
] as const;

export function BecomeSellerSteps() {
  const listRef = useRef<HTMLOListElement | null>(null);
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const node = listRef.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => {
        setActive(STEPS.length - 1);
        setStarted(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStarted(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started || active >= STEPS.length - 1) return;
    const timer = window.setTimeout(
      () => setActive((value) => Math.min(value + 1, STEPS.length - 1)),
      active < 0 ? 300 : 650
    );
    return () => window.clearTimeout(timer);
  }, [started, active]);

  const progress = active <= 0 ? 0 : Math.min(100, (active / (STEPS.length - 1)) * 100);

  return (
    <ol ref={listRef} className="relative mx-auto max-w-3xl">
      <div
        aria-hidden="true"
        className="absolute top-6 bottom-6 left-6 w-px -translate-x-1/2 bg-border/70"
      >
        <div
          className="w-full bg-gradient-to-b from-primary via-[#75c9e8] to-primary/40 transition-[height] duration-700 ease-out"
          style={{ height: `${progress}%` }}
        />
      </div>

      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const visible = index <= active;
        const isActive = index === active;

        return (
          <li key={step.title} className="relative pb-10 pl-16 last:pb-0 sm:pl-20">
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-0 left-0 flex size-12 items-center justify-center rounded-full border transition-all duration-500",
                visible
                  ? "border-primary/40 bg-secondary text-primary"
                  : "border-border bg-card text-muted-foreground",
                isActive &&
                  "border-primary bg-primary text-primary-foreground shadow-[0_0_34px_-6px_rgba(197,163,91,0.85)]"
              )}
            >
              {isActive ? (
                <span className="absolute inset-0 rounded-full border border-primary/50 motion-safe:animate-ping" />
              ) : null}
              <Icon className="relative size-5" />
            </span>

            <article
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "rounded-2xl border p-5 transition-all duration-700 ease-out sm:p-6",
                visible ? "translate-y-0 opacity-100 blur-0" : "translate-y-5 opacity-0 blur-[3px]",
                isActive
                  ? "border-primary/35 bg-card/80 shadow-[0_18px_50px_-30px_rgba(197,163,91,0.6)]"
                  : "border-primary/12 bg-card/45 hover:border-primary/25 hover:bg-card/65"
              )}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
                  Step {String(index + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  {step.hint}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{step.description}</p>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
