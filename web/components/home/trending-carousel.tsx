"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import type { Product } from "@/lib/home/types";

function imageFor(product: Product) {
  return product.imageURL || product.thumbnail || product.image;
}

function productHref(product: Product) {
  const id = product._id || product.slug;
  return id ? `/products/${id}` : "/explore";
}

export function TrendingCarousel({ products }: { products: Product[] }) {
  const track = useRef<HTMLDivElement>(null);

  function move(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;
    element.scrollBy({
      left: direction * Math.max(element.clientWidth * 0.82, 280),
      behavior: "smooth",
    });
  }

  return (
    <section className="overflow-hidden border-y border-primary/15 bg-[#0a100d]" aria-labelledby="trending-now-heading">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-18 lg:px-8">
        <Reveal y={20} className="flex items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.22em] text-[#75c9e8] uppercase">Loved by creators</p>
            <h2 id="trending-now-heading" className="text-3xl font-bold tracking-tight text-[#f1f5f3] sm:text-[2rem]">
              Trending Now
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#98a8a2] sm:text-[15px]">
              The highest rated finds from across the marketplace.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => move(-1)} aria-label="Scroll trending products left" className="grid size-11 place-items-center rounded-full border border-[#c5a35b]/30 text-[#e8d5a3] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c5a35b] hover:bg-[#103d2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Scroll trending products right" className="grid size-11 place-items-center rounded-full border border-[#c5a35b]/30 text-[#e8d5a3] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c5a35b] hover:bg-[#103d2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </Reveal>

        <Reveal y={24} delay={120}>
        <div ref={track} className="mt-9 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Highly rated products">
          {products.map((product, index) => {
            const image = imageFor(product);
            return (
              <article key={product._id ?? product.slug ?? `${product.name}-${index}`} className="group relative h-[340px] min-w-[86%] snap-start overflow-hidden rounded-2xl border border-white/10 bg-[#10251e] sm:h-[390px] sm:min-w-[62%] lg:min-w-[48%]">
                <Link href={productHref(product)} className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset" aria-label={`View ${product.name}`}>
                  {image ? (
                    <Image src={image} alt={product.imageAlt || product.name} fill unoptimized sizes="(max-width: 640px) 86vw, (max-width: 1024px) 62vw, 48vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  ) : (
                    <div className="h-full bg-[radial-gradient(ellipse_at_top,rgba(117,201,232,0.2),transparent_55%),linear-gradient(135deg,#14392c,#071c16)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071c16] via-[#071c16]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <div className="flex items-center gap-2 text-sm text-[#e8d5a3]">
                      <Star className="size-4 fill-current" aria-hidden="true" />
                      <span className="font-semibold">{product.rating?.toFixed(1)}</span>
                      {typeof product.reviewCount === "number" && <span className="text-[#c5eeff]/80">({product.reviewCount} reviews)</span>}
                    </div>
                    {product.category && <p className="mt-3 text-[11px] font-medium tracking-[0.16em] text-[#75c9e8] uppercase">{product.category}</p>}
                    <h3 className="mt-1 line-clamp-2 text-2xl font-semibold tracking-tight text-[#f1f5f3] sm:text-3xl">{product.name}</h3>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#e8d5a3]">Explore product <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
        </Reveal>
      </div>
    </section>
  );
}
