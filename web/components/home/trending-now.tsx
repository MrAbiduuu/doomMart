import { getHomeProducts } from "@/lib/home/products";
import type { Product } from "@/lib/home/types";
import { TrendingCarousel } from "./trending-carousel";

function selectTrendingProducts(products: Product[]): Product[] {
  return products
    .filter(
      (product) =>
        (!product.status || product.status === "approved") &&
        typeof product.rating === "number" &&
        Number.isFinite(product.rating) &&
        product.rating >= 4
    )
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
}

export async function TrendingNowSection() {
  const { products, error } = await getHomeProducts();
  const trendingProducts = selectTrendingProducts(products);

  if (error || trendingProducts.length === 0) return null;

  return <TrendingCarousel products={trendingProducts} />;
}
