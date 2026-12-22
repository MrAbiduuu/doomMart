import { Suspense } from "react";

import {
  FeaturedProductsSection,
  FeaturedProductsSkeleton,
  HomeCategories,
  HomeCreatorCta,
  HomeFinalCta,
  HomeHero,
  HomeValueProps,
  TrendingNowSection,
} from "@/components/home";

export default function HomePage() {
  return (
    <main>
      <HomeHero />
      <Suspense fallback={<FeaturedProductsSkeleton />}>
        <FeaturedProductsSection />
      </Suspense>
      <div id="categories" className="scroll-mt-20">
        <HomeCategories />
      </div>
      <HomeValueProps />
      <Suspense fallback={null}>
        <TrendingNowSection />
      </Suspense>
      <HomeCreatorCta />
      <HomeFinalCta />
    </main>
  );
}
