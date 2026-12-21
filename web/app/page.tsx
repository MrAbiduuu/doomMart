import {
  FeaturedProductsSection,
  HomeCategories,
  HomeCreatorCta,
  HomeFinalCta,
  HomeHero,
  HomeValueProps,
} from "@/components/home";
import { getHomeProducts } from "@/lib/home/products";

export default async function HomePage() {
  const { products, error } = await getHomeProducts();

  return (
    <main>
      <HomeHero />
      <FeaturedProductsSection products={products} error={error} />
      <div id="categories" className="scroll-mt-20">
        <HomeCategories />
      </div>
      <HomeValueProps />
      <HomeCreatorCta />
      <HomeFinalCta />
    </main>
  );
}
