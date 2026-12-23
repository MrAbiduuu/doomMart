import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, Search } from "lucide-react";

const rise = (delay: number) => ({ animationDelay: `${delay}ms` });

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[65svh] items-center overflow-hidden px-5 py-20 sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="dm-spin-slow absolute inset-0 m-auto size-[min(80vw,38rem)] rounded-full border border-dashed border-primary/15" />
        <div className="dm-spin-reverse absolute inset-0 m-auto size-[min(58vw,27rem)] rounded-full border border-primary/10">
          <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_16px_4px] shadow-primary/40" />
        </div>
        <div className="dm-breathe absolute inset-0 m-auto size-[min(36vw,16rem)] rounded-full bg-primary/5 blur-3xl" />
      </div>
      <section className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <div className="dm-fade-rise mb-7 flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-card text-primary shadow-sm" style={rise(0)}>
          <Compass className="size-7" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <p className="dm-fade-rise text-xs font-semibold tracking-[0.24em] text-primary uppercase" style={rise(90)}>
          Lost in the marketplace?
        </p>
        <p
          className="dm-fade-rise mt-3 bg-gradient-to-b from-primary to-foreground/70 bg-clip-text text-[clamp(6rem,22vw,12rem)] leading-[0.85] font-bold tracking-[-0.09em] text-transparent"
          style={rise(160)}
          aria-hidden="true"
        >
          404
        </p>
        <h1 className="dm-fade-rise mt-7 text-3xl font-semibold tracking-tight sm:text-4xl" style={rise(240)}>
          This page wandered off.
        </h1>
        <p className="dm-fade-rise mt-3 max-w-md text-base leading-7 text-muted-foreground" style={rise(320)}>
          The link may be old, or this page may have moved. Let’s get you back to something good.
        </p>
        <div className="dm-fade-rise mt-8 flex flex-col items-center gap-3 sm:flex-row" style={rise(400)}>
          <Link
            href="/"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" /> Back to home
          </Link>
          <Link
            href="/explore"
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card/70 px-5 text-sm font-semibold transition hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Search className="size-4" aria-hidden="true" /> Explore products{" "}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
