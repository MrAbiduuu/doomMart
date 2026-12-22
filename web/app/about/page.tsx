import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Gem, HeartHandshake, Layers3, Sparkles } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn how DoomMart brings independent creators and ambitious builders together through thoughtful digital tools and assets.",
};

const principles = [
  {
    icon: Gem,
    title: "Quality with purpose",
    description: "We make room for useful, carefully crafted digital products that help turn a good idea into a finished project.",
  },
  {
    icon: HeartHandshake,
    title: "Creators come first",
    description: "Independent makers deserve a welcoming place to share their work and connect with people who value it.",
  },
  {
    icon: Layers3,
    title: "A clearer way to discover",
    description: "A considered collection makes it easier to find the right starting point, whether you are designing, building, or creating.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="relative isolate overflow-hidden border-b border-primary/20" aria-labelledby="about-heading">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="dm-float-slow absolute -top-36 right-[-8rem] size-[28rem] rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.16),transparent_68%)] blur-2xl" />
          <div className="dm-float absolute bottom-[-12rem] left-[-8rem] size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.14),transparent_70%)] blur-2xl" />
        </div>
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-8">
          <div>
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-secondary/50 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
                <Sparkles className="size-3.5 text-[#75c9e8]" aria-hidden="true" /> A marketplace for making
              </p>
            </Reveal>
            <Reveal delay={100} y={26}>
              <h1 id="about-heading" className="mt-7 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Great ideas deserve <span className="bg-gradient-to-r from-[#7ed7a8] via-[#75c9e8] to-[#c5eeff] bg-clip-text text-transparent">great tools.</span>
              </h1>
            </Reveal>
            <Reveal delay={180}>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                DoomMart is a digital marketplace for the people who imagine, design, and build what comes next. We bring useful creative assets and independent creators into one place, so your next project has a stronger place to begin.
              </p>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button size="lg" render={<Link href="/explore" />} nativeButton={false} className="h-11 bg-primary px-6 text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary/90">
                  Explore the marketplace <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
                </Button>
                <Button size="lg" variant="outline" render={<Link href="/become-seller" />} nativeButton={false} className="h-11 border-primary/35 px-6 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/10 hover:text-primary">
                  Meet the creator community
                </Button>
              </div>
            </Reveal>
          </div>
          <Reveal delay={180} y={30} className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-secondary/80 p-7 shadow-[0_28px_80px_-42px_rgba(117,201,232,0.38)] dark:bg-[linear-gradient(145deg,rgba(16,61,46,0.92),rgba(7,28,22,0.92))] sm:p-10">
              <div aria-hidden="true" className="absolute -right-12 -top-16 size-56 rounded-full border border-primary/20" />
              <div aria-hidden="true" className="absolute -right-4 -top-8 size-40 rounded-full border border-[#75c9e8]/20" />
              <div className="relative flex size-14 items-center justify-center rounded-2xl border border-primary/30 bg-background/60 text-primary shadow-[0_0_32px_-12px_rgba(197,163,91,0.65)]">
                <Compass className="size-7" aria-hidden="true" />
              </div>
              <p className="relative mt-12 text-xs font-semibold tracking-[0.2em] text-[#75c9e8] uppercase">Our point of view</p>
              <p className="relative mt-4 text-2xl leading-snug font-medium text-balance sm:text-3xl">A good marketplace should make discovery feel like the start of something.</p>
              <div className="relative mt-8 h-px bg-gradient-to-r from-primary/50 via-[#75c9e8]/25 to-transparent" />
              <p className="relative mt-5 text-sm leading-7 text-muted-foreground">Find the pieces that fit your vision, support the people who made them, and get back to making your own work.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="values-heading">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">What guides us</p>
          <h2 id="values-heading" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A thoughtful home for digital craft.</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">We are shaping DoomMart around the things that matter when you are choosing tools for work you care about.</p>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {principles.map((principle, index) => {
            const Icon = principle.icon;
            return (
              <Reveal key={principle.title} delay={index * 100} className="h-full">
                <article className="group h-full rounded-2xl border border-primary/15 bg-card/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:bg-card sm:p-7">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-secondary/70 text-primary transition-colors group-hover:border-primary/40 group-hover:text-[#e8d5a3]">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 text-lg font-semibold">{principle.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{principle.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-t border-primary/15 bg-secondary/20" aria-labelledby="about-cta-heading">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Reveal>
            <h2 id="about-cta-heading" className="text-2xl font-semibold tracking-tight">Your next project starts somewhere.</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Find inspiration, discover new tools, and make it yours.</p>
          </Reveal>
          <Reveal delay={100}>
            <Button render={<Link href="/explore" />} nativeButton={false} className="w-fit bg-primary text-primary-foreground hover:bg-primary/90">
              Start exploring <ArrowRight className="size-4" aria-hidden="true" data-icon="inline-end" />
            </Button>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
