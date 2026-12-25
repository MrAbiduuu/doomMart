import Link from "next/link";
import { ArrowRight, Coins, Globe, Palette } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

const perks = [
  { label: "Sell your craft", icon: Palette },
  { label: "Reach global buyers", icon: Globe },
  { label: "Earn from your work", icon: Coins },
] as const;

export function HomeCreatorCta() {
  return (
    <section className="border-b border-primary/15 bg-secondary/30 dark:bg-[#081a14]" aria-labelledby="creator-cta-heading">
      <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-20 lg:px-8">
        <Reveal y={28}>
        <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-card px-6 py-10 shadow-[0_24px_70px_-35px_rgba(0,0,0,0.35)] dark:bg-[linear-gradient(135deg,#0f2d23_0%,#10251e_45%,#132f27_100%)] dark:shadow-[0_24px_70px_-35px_rgba(0,0,0,0.95)] sm:px-10 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -top-20 right-[-5%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.22),transparent_68%)] blur-2xl" />
            <div className="absolute bottom-[-20%] left-[10%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.14),transparent_70%)] blur-2xl" />
            <div className="absolute top-0 right-0 h-full w-1/2 bg-[linear-gradient(115deg,transparent_0%,transparent_45%,rgba(197,163,91,0.05)_45%,rgba(197,163,91,0.05)_46%,transparent_46%)]" />
          </div>

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">For creators</p>
              <h2 id="creator-cta-heading" className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Your Creations Deserve a Marketplace.
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">
                Turn your creativity into income by selling your digital products on DoomMart. Join a marketplace built
                for ambitious builders and independent makers.
              </p>
              <div className="mt-8">
                <Button
                  size="lg"
                  render={<Link href="/become-seller" />}
                  nativeButton={false}
                  className="h-11 bg-primary px-6 text-primary-foreground shadow-[0_10px_28px_-14px_rgba(197,163,91,0.95)] hover:bg-primary/90"
                >
                  Start Selling
                  <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {perks.map((perk, index) => {
                const Icon = perk.icon;
                return (
                  <Reveal key={perk.label} delay={120 + index * 90} y={16}>
                  <div
                    className="flex items-center gap-4 rounded-xl border border-primary/15 bg-background/60 px-4 py-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 dark:bg-[#071c16]/35"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-secondary/60">
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-medium text-foreground">{perk.label}</p>
                  </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
