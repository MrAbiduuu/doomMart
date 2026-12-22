import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { SellerProductForm } from "@/components/dashboard/seller-product-form";
import { getSellerProduct } from "@/lib/seller/dashboard";

type EditProductPageProps = {
  params: Promise<{ productId: string }>;
};

export default async function SellerEditProductPage({ params }: EditProductPageProps) {
  const { productId } = await params;
  const product = await getSellerProduct(productId);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <Link
          href="/dashboard/seller/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to My Products
        </Link>
        <p className="mt-2 text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Edit Product</h2>
        <p className="text-sm text-muted-foreground">Update the listing details for {product.name}.</p>
      </header>

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <SellerProductForm product={product} />
      </div>
    </div>
  );
}
