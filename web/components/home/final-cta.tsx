import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export function HomeFinalCta() {
  return (
    <section className="relative overflow-hidden bg-background" aria-labelledby="final-cta-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute top-1/2 left-1/2 h-80 w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(117,201,232,0.12),transparent_65%)] blur-2xl" />
        <div className="absolute top-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <Reveal y={24} className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">Ready when you are</p>
          <h2 id="final-cta-heading" className="mt-4 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
            Your Next Great Creation Starts Here.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Explore premium assets forged by independent creators and build something worth ruling.
          </p>
          <div className="mt-9 flex justify-center">
            <Button
              size="lg"
              render={<Link href="/explore" />}
              nativeButton={false}
              className="h-11 bg-primary px-7 text-primary-foreground shadow-[0_10px_28px_-14px_rgba(197,163,91,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_16px_34px_-14px_rgba(197,163,91,0.95)]"
            >
              Explore DoomMart
              <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
