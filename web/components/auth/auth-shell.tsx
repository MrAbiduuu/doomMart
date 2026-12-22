import type { ReactNode } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({ eyebrow, title, description, children, footer }: AuthShellProps) {
  return (
    <main className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="dm-float-slow absolute -top-28 left-[10%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(117,201,232,0.16),transparent_68%)] blur-2xl" />
        <div className="dm-float absolute right-[6%] bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(197,163,91,0.14),transparent_70%)] blur-2xl" />
        <div className="absolute top-0 left-1/2 h-px w-[min(72rem,92%)] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </div>

      <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
            <Reveal y={16}>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-secondary/50 px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-primary uppercase shadow-[0_0_0_1px_rgba(117,201,232,0.08)]">
                <Sparkles className="size-3.5 text-[#75c9e8]" aria-hidden="true" />
                {eyebrow}
              </p>
            </Reveal>
            <Reveal delay={90} y={24}>
              <h1 className="mt-7 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
                {title}
              </h1>
            </Reveal>
            <Reveal delay={170} y={20}>
              <p className="mt-5 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg lg:max-w-none">
                {description}
              </p>
            </Reveal>

            <Reveal delay={260} y={18}>
              <div className="mt-10 hidden gap-6 border-t border-primary/15 pt-6 text-sm text-muted-foreground lg:grid">
                <div className="flex items-start gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#75c9e8] shadow-[0_0_10px_rgba(117,201,232,0.9)]" />
                  <p><span className="font-medium text-foreground/90">Premium digital goods.</span> Discover assets crafted by independent creators.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_10px_rgba(197,163,91,0.9)]" />
                  <p><span className="font-medium text-foreground/90">Built for builders.</span> Tools, templates, and resources for ambitious projects.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#7ed7a8] shadow-[0_0_10px_rgba(126,215,168,0.8)]" />
                  <p><span className="font-medium text-foreground/90">Secure by design.</span> Your account and purchases are handled with care.</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={350} y={12}>
              <p className="mt-10 hidden text-sm text-muted-foreground lg:block">
                <Link href="/" className="text-primary/90 underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  &larr; Back to home
                </Link>
              </p>
            </Reveal>
          </div>

          <Reveal delay={160} y={28} className="mx-auto w-full max-w-md">
            <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-card/75 p-6 shadow-[0_24px_70px_-40px_rgba(0,0,0,0.95),0_0_0_1px_rgba(117,201,232,0.06)] backdrop-blur-sm sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
              {children}
              <div className="mt-6 border-t border-primary/15 pt-6 text-center text-sm text-muted-foreground">
                {footer}
              </div>
            </div>
            <p className="mt-6 text-center text-xs leading-6 text-muted-foreground/80">
              By continuing, you agree to our{" "}
              <Link href="/terms" className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Privacy Policy
              </Link>
              .
            </p>
            <p className="mt-4 text-center text-sm text-muted-foreground lg:hidden">
              <Link href="/" className="text-primary/90 underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                &larr; Back to home
              </Link>
            </p>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
