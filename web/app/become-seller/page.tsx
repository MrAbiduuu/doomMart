import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HandCoins, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { BecomeSellerSteps } from "@/components/seller/become-seller-steps";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Become a Seller",
  description:
    "Turn your digital products into income on DoomMart. Follow the steps to apply, get approved, publish your work, and start selling.",
};

const perks = [
  {
    icon: HandCoins,
    title: "Earn from your craft",
    description: "Sell digital products once and let them keep working for you.",
  },
  {
    icon: ShieldCheck,
    title: "A marketplace built on trust",
    description: "Clear product pages and a checkout flow designed for secure purchases.",
  },
  {
    icon: TrendingUp,
    title: "Grow with your dashboard",
    description: "Track sales, orders and earnings from one seller workspace.",
  },
] as const;

export default function BecomeSellerPage() {
  return (
    <main>
      <section
        className="relative isolate overflow-hidden border-b border-primary/20"
        aria-labelledby="become-seller-heading"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="dm-float-slow absolute -top-36 right-[-8rem] size-[28rem] rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.16),transparent_68%)] blur-2xl" />
          <div className="dm-float absolute bottom-[-12rem] left-[-8rem] size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.14),transparent_70%)] blur-2xl" />
        </div>

        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8">
          <div>
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-secondary/50 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
                <Sparkles className="size-3.5 text-[#75c9e8]" aria-hidden="true" /> For creators &amp; makers
              </p>
            </Reveal>
            <Reveal delay={100} y={26}>
              <h1
                id="become-seller-heading"
                className="mt-7 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
              >
                Turn what you make into{" "}
                <span className="bg-gradient-to-r from-[#7ed7a8] via-[#75c9e8] to-[#c5eeff] bg-clip-text text-transparent">
                  what you earn.
                </span>
              </h1>
            </Reveal>
            <Reveal delay={180}>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Selling on DoomMart starts with a free account and a short application. Follow the
                steps below to open your storefront, publish your digital products, and reach buyers
                who are looking for exactly what you build.
              </p>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  render={<Link href="/sign-up" />}
                  nativeButton={false}
                  className="h-11 bg-primary px-6 text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  Create your account{" "}
                  <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={<Link href="/explore" />}
                  nativeButton={false}
                  className="h-11 border-primary/35 px-6 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
                >
                  Explore the marketplace
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal delay={180} y={30}>
            <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-secondary/80 p-7 shadow-[0_28px_80px_-42px_rgba(117,201,232,0.38)] dark:bg-[linear-gradient(145deg,rgba(16,61,46,0.92),rgba(7,28,22,0.92))] sm:p-9">
              <div
                aria-hidden="true"
                className="absolute -top-16 -right-12 size-56 rounded-full border border-primary/20"
              />
              <div
                aria-hidden="true"
                className="absolute -top-8 -right-4 size-40 rounded-full border border-[#75c9e8]/20"
              />
              <p className="relative text-xs font-semibold tracking-[0.2em] text-[#75c9e8] uppercase">
                Why sell on DoomMart
              </p>
              <ul className="relative mt-6 space-y-5">
                {perks.map((perk) => {
                  const Icon = perk.icon;
                  return (
                    <li key={perk.title} className="flex gap-4">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-background/50 text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{perk.title}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {perk.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
        aria-labelledby="seller-steps-heading"
      >
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            From idea to first sale
          </p>
          <h2
            id="seller-steps-heading"
            className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            How to become a seller.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Six steps, in order. Scroll down and we&apos;ll walk you through each one.
          </p>
        </Reveal>

        <div className="mt-14">
          <BecomeSellerSteps />
        </div>
      </section>

      <section className="border-t border-primary/15 bg-[#081a14]" aria-labelledby="seller-cta-heading">
        <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-20 lg:px-8">
          <Reveal y={28}>
            <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-[linear-gradient(135deg,#0f2d23_0%,#10251e_45%,#132f27_100%)] px-6 py-10 text-center shadow-[0_24px_70px_-35px_rgba(0,0,0,0.95)] sm:px-10 sm:py-14">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute -top-20 right-[-5%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.22),transparent_68%)] blur-2xl" />
                <div className="absolute bottom-[-20%] left-[10%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.14),transparent_70%)] blur-2xl" />
              </div>
              <div className="relative">
                <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">
                  Ready when you are
                </p>
                <h2
                  id="seller-cta-heading"
                  className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
                >
                  Your next product could be your first sale.
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted-foreground">
                  Create an account, apply to sell, and bring your work to a marketplace built for
                  independent creators.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button
                    size="lg"
                    render={<Link href="/sign-up" />}
                    nativeButton={false}
                    className="h-11 bg-primary px-6 text-primary-foreground shadow-[0_10px_28px_-14px_rgba(197,163,91,0.95)] hover:bg-primary/90"
                  >
                    Get started{" "}
                    <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    render={<Link href="/contact" />}
                    nativeButton={false}
                    className="h-11 border-primary/35 px-6 text-foreground hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
                  >
                    Ask a question
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
