import Link from "next/link";
import {
  ArrowUpRight,
  Code2,
  LayoutTemplate,
  MonitorSmartphone,
  Palette,
  PenTool,
  Presentation,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";

const categories = [
  {
    name: "Developer Resources",
    description: "Snippets, starters, and tools built to ship faster.",
    icon: Code2,
    href: "/explore?category=Developer%20Resources",
    accent: "text-[#75c9e8]",
  },
  {
    name: "Website Templates",
    description: "Polished site foundations for products and brands.",
    icon: LayoutTemplate,
    href: "/explore?category=Website%20Templates",
    accent: "text-primary",
  },
  {
    name: "UI Kits",
    description: "Component systems and interface kits with premium craft.",
    icon: Palette,
    href: "/explore?category=UI%20Kits",
    accent: "text-[#7ed7a8]",
  },
  {
    name: "Dashboard Templates",
    description: "Data-rich admin layouts ready for real products.",
    icon: MonitorSmartphone,
    href: "/explore?category=Dashboard%20Templates",
    accent: "text-[#c5eeff]",
  },
  {
    name: "Presentation Templates",
    description: "Pitch-ready decks that make ideas feel inevitable.",
    icon: Presentation,
    href: "/explore?category=Presentation%20Templates",
    accent: "text-primary",
  },
  {
    name: "Icons & Illustrations",
    description: "Distinctive visuals to give your work a signature edge.",
    icon: PenTool,
    href: "/explore?category=Icons%20%26%20Illustrations",
    accent: "text-[#75c9e8]",
  },
] as const;

export function HomeCategories() {
  return (
    <section className="border-b border-primary/15 bg-background" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-20 lg:px-8">
        <Reveal y={20} className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">Browse by category</p>
          <h2 id="categories-heading" className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Explore Your Arsenal
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Everything you need to create, build, and innovate.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <Reveal key={category.name} delay={index * 70} y={24}>
              <Link
                href={category.href}
                className="group relative flex h-full min-h-40 flex-col rounded-2xl border border-primary/15 bg-card/70 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/35 hover:bg-card hover:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-secondary/70 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                    <Icon className={`size-5 ${category.accent}`} aria-hidden="true" />
                  </div>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{category.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{category.description}</p>
                <p className="mt-auto pt-5 text-xs font-medium tracking-wide text-muted-foreground/80">
                  Browse category
                </p>
              </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
