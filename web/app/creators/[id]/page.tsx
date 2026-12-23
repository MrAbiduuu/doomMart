import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";

import { FeaturedProductCard } from "@/components/home/featured/featured-product-card";
import { getCreator } from "@/lib/creators";

type CreatorPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: CreatorPageProps): Promise<Metadata> {
  const { id } = await params;
  const creator = await getCreator(id);
  return creator
    ? { title: creator.name, description: creator.bio || `Digital products by ${creator.name} on DoomMart.` }
    : { title: "Creator not found" };
}

export default async function CreatorProfilePage({ params }: CreatorPageProps) {
  const { id } = await params;
  const creator = await getCreator(id);
  if (!creator) {
    notFound();
  }

  return (
    <main className="min-h-[70svh]">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to explore
        </Link>

        <header className="mt-6 flex flex-wrap items-center gap-5 rounded-2xl border border-border bg-card p-6">
          {creator.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={creator.image} alt={creator.name} width={72} height={72} className="size-18 rounded-full border border-primary/30 object-cover" />
          ) : (
            <span className="inline-flex size-18 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xl font-semibold text-primary">
              {creator.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart creator</p>
            <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold tracking-tight text-foreground">
              {creator.name}
              <BadgeCheck className="size-5 text-primary" aria-hidden="true" />
            </h1>
            {creator.bio ? <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{creator.bio}</p> : null}
            <p className="mt-2 text-xs text-muted-foreground">
              {creator.products.length} {creator.products.length === 1 ? "product" : "products"} in the marketplace
            </p>
          </div>
        </header>

        {creator.products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-foreground">No published products yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">This creator hasn&apos;t listed anything approved yet.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {creator.products.map((product, index) => (
              <FeaturedProductCard key={product._id ?? product.slug ?? `${product.name}-${index}`} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
