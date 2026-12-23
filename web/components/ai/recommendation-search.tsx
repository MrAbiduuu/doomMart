"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, LoaderCircle, Package, Sparkles } from "lucide-react";

interface RecommendationProduct {
  id: string;
  name: string;
  category?: string;
  price?: number;
  imageURL?: string;
  shortDescription?: string;
}

interface RecommendationResponse {
  products: RecommendationProduct[];
  source: "gemini" | "fallback";
  message?: string;
}

const EXAMPLES = [
  "A dark fantasy UI kit",
  "Developer tools under $50",
  "Templates for a SaaS landing page",
  "Something for 3D game assets",
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function RecommendationSearch() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(value: string) {
    const text = value.trim();
    if (text.length < 2) {
      setError("Type at least two characters so the assistant has something to work with.");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/ai/recommendations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: text }),
      });
      const payload = (await response.json().catch(() => null)) as RecommendationResponse | null;
      if (!response.ok || !payload) {
        throw new Error(payload?.message || "AI recommendations are unavailable right now.");
      }
      setResult(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit(query);
        }}
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:p-5"
      >
        <label className="sr-only" htmlFor="ai-query">
          What are you looking for?
        </label>
        <input
          id="ai-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={300}
          placeholder="Describe what you need, e.g. a minimal pricing page template"
          className="h-12 min-w-0 flex-1 rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
        >
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
          {busy ? "Thinking…" : "Recommend"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Try:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            disabled={busy}
            onClick={() => {
              setQuery(example);
              void submit(example);
            }}
            className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/40 hover:bg-secondary disabled:cursor-wait disabled:opacity-60"
          >
            {example}
          </button>
        ))}
      </div>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {busy ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-40 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : null}

      {result && !busy ? (
        result.products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-foreground">No matching products</h2>
            <p className="mt-1 text-sm text-muted-foreground">Try describing it differently or browse the marketplace.</p>
            <Link href="/explore" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              Explore products
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-8 text-xs text-muted-foreground">
              {result.source === "gemini"
                ? "Picked by DoomBot from the live catalog."
                : "Keyword matches from the live catalog (AI was unavailable)."}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.products.map((product) => (
                <article key={product.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/30">
                  <div className="relative aspect-[16/9] bg-secondary">
                    {product.imageURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.imageURL} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-primary">
                        <Package className="size-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-primary uppercase">{product.category || "Digital product"}</p>
                    <h3 className="mt-1 line-clamp-2 font-semibold text-foreground">{product.name}</h3>
                    {product.shortDescription ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{product.shortDescription}</p>
                    ) : null}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <span className="text-sm font-semibold text-foreground">
                        {typeof product.price === "number" ? money.format(product.price) : "See listing"}
                      </span>
                      <Link href={`/products/${encodeURIComponent(product.id)}`} className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline">
                        View <ArrowRight className="size-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )
      ) : null}
    </div>
  );
}
