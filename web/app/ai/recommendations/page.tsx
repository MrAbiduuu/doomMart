import type { Metadata } from "next";

import { RecommendationSearch } from "@/components/ai/recommendation-search";

export const metadata: Metadata = {
  title: "AI Recommendations",
  description: "Tell DoomBot what you're looking for and get matching digital products from the DoomMart catalog.",
};

export default function AiRecommendationsPage() {
  return (
    <main className="min-h-[70svh]">
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomBot</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">AI Recommendations</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Describe what you need in plain words. DoomBot picks products from the real DoomMart catalog - it never
          invents listings or prices.
        </p>
        <div className="mt-8">
          <RecommendationSearch />
        </div>
      </section>
    </main>
  );
}
