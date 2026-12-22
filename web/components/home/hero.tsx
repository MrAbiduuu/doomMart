import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Store } from "lucide-react";

import heroImage from "@/app/images.jpg";
import { SearchBar } from "@/components/home/search-bar";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export function HomeHero() {
  return (
    <section
      className="relative overflow-hidden border-b border-primary/20 bg-background"
      aria-labelledby="home-hero-heading"
    >
      {/* Ambient atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="dm-float-slow absolute -top-24 left-[8%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.18),transparent_68%)] blur-2xl" />
        <div className="dm-float absolute bottom-0 left-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.16),transparent_70%)] blur-2xl" />
        <div className="absolute top-1/3 left-1/2 h-px w-[40%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </div>

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl grid-cols-1 lg:grid-cols-2">
        {/* Left: content */}
        <div className="relative z-10 flex flex-col justify-center px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20 xl:pr-14">
          <Reveal delay={0} y={18}>
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-secondary/50 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-primary uppercase shadow-[0_0_0_1px_rgba(117,201,232,0.08)]">
              <Sparkles className="size-3.5 text-[#75c9e8]" aria-hidden="true" />
              The Ultimate Digital Marketplace
            </p>
          </Reveal>

          <Reveal delay={100} y={28}>
            <h1
              id="home-hero-heading"
              className="mt-7 max-w-2xl text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.5rem] xl:text-6xl"
            >
              Rule Your Workflow.{" "}
              <span className="bg-gradient-to-r from-[#7ed7a8] via-[#75c9e8] to-[#c5eeff] bg-clip-text text-transparent">
                Discover Your Power.
              </span>
            </h1>
          </Reveal>

          <Reveal delay={180} y={24}>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              Explore exceptional digital products, premium UI kits, developer
              resources, and creative assets from independent creators.
            </p>
          </Reveal>

          <Reveal delay={260} y={24}>
            <div className="mt-8 max-w-xl">
              <SearchBar size="lg" />
            </div>
          </Reveal>

          <Reveal delay={340} y={20}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                size="lg"
                render={<Link href="/explore" />}
                nativeButton={false}
                className="h-11 bg-primary px-6 text-primary-foreground shadow-[0_10px_28px_-14px_rgba(197,163,91,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_16px_34px_-14px_rgba(197,163,91,0.95)]"
              >
                Explore Marketplace
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" data-icon="inline-end" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/become-seller" />}
                nativeButton={false}
                className="h-11 border-primary/35 bg-transparent px-6 text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
              >
                <Store className="size-4" aria-hidden="true" data-icon="inline-start" />
                Become a Seller
              </Button>
            </div>
          </Reveal>

          <Reveal delay={420} y={16}>
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-primary/15 pt-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#75c9e8] shadow-[0_0_10px_rgba(117,201,232,0.9)]" />
                <span>Premium digital assets</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_rgba(197,163,91,0.9)]" />
                <span>Independent creators</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#7ed7a8] shadow-[0_0_10px_rgba(126,215,168,0.8)]" />
                <span>Secure digital purchases</span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: cinematic visual */}
        <div className="relative min-h-[420px] overflow-hidden border-t border-primary/15 lg:min-h-0 lg:border-t-0 lg:border-l">
          <Image
            src={heroImage}
            alt="A hooded armored ruler with glowing green eyes standing before a frozen gothic castle in a dark emerald winter atmosphere"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-[center_20%] transition-transform duration-[8000ms] ease-out hover:scale-[1.03]"
          />

          {/* Readability / blend overlays */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-background via-background/45 to-transparent lg:from-background/90 lg:via-background/20 lg:to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(117,201,232,0.12),transparent_45%),radial-gradient(ellipse_at_80%_70%,rgba(197,163,91,0.18),transparent_40%)]"
          />
          <div aria-hidden="true" className="absolute inset-0 ring-1 ring-inset ring-primary/10" />

          {/* Atmospheric particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="snow-particle absolute left-[12%] top-[12%] size-1 rounded-full bg-[#c5eeff]/70" style={{ animationDelay: "0s", animationDuration: "9s" }} />
            <span className="snow-particle absolute left-[28%] top-[28%] size-1.5 rounded-full bg-primary/50" style={{ animationDelay: "1.5s", animationDuration: "11s" }} />
            <span className="snow-particle absolute left-[62%] top-[10%] size-1 rounded-full bg-[#f1f5f3]/60" style={{ animationDelay: "0.8s", animationDuration: "10s" }} />
            <span className="snow-particle absolute left-[78%] top-[32%] size-1.5 rounded-full bg-[#75c9e8]/45" style={{ animationDelay: "2.4s", animationDuration: "12s" }} />
            <span className="snow-particle absolute left-[48%] top-[18%] size-1 rounded-full bg-primary/40" style={{ animationDelay: "3.2s", animationDuration: "8.5s" }} />
            <span className="snow-particle absolute left-[86%] top-[18%] size-1 rounded-full bg-[#c5eeff]/55" style={{ animationDelay: "1.1s", animationDuration: "9.5s" }} />
            <span className="snow-particle absolute left-[20%] top-[6%] size-1 rounded-full bg-[#f1f5f3]/45" style={{ animationDelay: "4s", animationDuration: "13s" }} />
          </div>

          {/* Character dialogue */}
          <Reveal delay={500} y={18} className="absolute right-4 bottom-6 left-4 z-10 max-w-md sm:right-8 sm:bottom-8 sm:left-auto sm:ml-auto">
            <figure>
              <div className="rounded-xl border border-primary/25 bg-[#071c16]/55 px-5 py-4 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.95)] backdrop-blur-md">
                <div aria-hidden="true" className="mb-2 h-px w-14 bg-gradient-to-r from-primary to-transparent" />
                <blockquote className="font-serif text-lg leading-snug tracking-wide text-[#e8d5a3] sm:text-xl">
                  &ldquo;Hell answers to me, For I Am DOOM!&rdquo;
                </blockquote>
                <figcaption className="mt-2 text-[10px] font-medium tracking-[0.24em] text-muted-foreground uppercase">
                  The Ruler of DoomMart
                </figcaption>
              </div>
            </figure>
          </Reveal>

          {/* Floating preview cards */}
          <Reveal delay={650} y={14} className="pointer-events-none absolute top-8 right-4 hidden w-44 flex-col gap-3 sm:flex lg:right-6 xl:right-8">
          <div
            aria-hidden="true"
            className="contents"
          >
            <div className="rounded-xl border border-[#75c9e8]/20 bg-[#10251e]/55 p-3 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md">
              <p className="text-[10px] tracking-[0.16em] text-[#75c9e8] uppercase">Premium Asset</p>
              <p className="mt-1 text-sm font-medium text-foreground">UI Kits &amp; Systems</p>
              <div className="mt-2 h-1 w-full rounded-full bg-secondary">
                <div className="h-1 w-2/3 rounded-full bg-gradient-to-r from-primary to-[#75c9e8]" />
              </div>
            </div>
            <div className="ml-6 rounded-xl border border-primary/20 bg-[#10251e]/50 p-3 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md">
              <p className="text-[10px] tracking-[0.16em] text-primary uppercase">Creator Forge</p>
              <p className="mt-1 text-sm font-medium text-foreground">Built by independents</p>
            </div>
          </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
