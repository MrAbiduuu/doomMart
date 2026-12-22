import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";

const values = [
  {
    title: "Premium Digital Assets",
    description:
      "Carefully crafted resources built for real projects — from UI systems to developer tools that feel production-ready.",
    icon: Sparkles,
    accent: "text-primary",
  },
  {
    title: "Independent Creators",
    description:
      "Discover work from builders and designers who pour their craft into every asset, not mass-produced templates.",
    icon: BadgeCheck,
    accent: "text-[#75c9e8]",
  },
  {
    title: "Secure Digital Purchases",
    description:
      "A marketplace built for trust, with clear product details and a checkout flow designed to protect every purchase.",
    icon: ShieldCheck,
    accent: "text-[#7ed7a8]",
  },
] as const;

export function HomeValueProps() {
  return (
    <section className="border-b border-primary/15 bg-background" aria-labelledby="why-doommart-heading">
      <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-20 lg:px-8">
        <Reveal y={20} className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">Why DoomMart</p>
          <h2 id="why-doommart-heading" className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Built for creators. Made for builders.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            A premium marketplace where quality digital work meets the people who need it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Reveal key={value.title} delay={index * 100} y={24}>
              <div
                className="h-full rounded-2xl border border-primary/12 bg-card/50 p-7 shadow-[inset_0_1px_0_rgba(241,245,243,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:bg-card/70"
              >
                <div className="flex size-12 items-center justify-center rounded-xl border border-primary/20 bg-secondary/70">
                  <Icon className={`size-5 ${value.accent}`} aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-foreground">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{value.description}</p>
              </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
