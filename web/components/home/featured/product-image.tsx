import Image from "next/image";
import { Package } from "lucide-react";

import { ProductFileBadge } from "./product-badges";
import { WishlistButton } from "./wishlist-button";

function isRemoteSrc(src: string) {
  return /^https?:\/\//i.test(src);
}

export function ProductImage({
  name,
  thumbnail,
  imageAlt,
  fileType,
}: {
  name: string;
  thumbnail?: string;
  imageAlt?: string;
  fileType?: string;
}) {
  return (
    <div className="relative aspect-[4/3.15] overflow-hidden bg-[#0a1713]">
      {thumbnail ? (
        <Image
          src={thumbnail}
          alt={imageAlt || name}
          fill
          unoptimized={isRemoteSrc(thumbnail)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_top,rgba(117,201,232,0.16),transparent_52%),linear-gradient(180deg,#14392c_0%,#0a1a15_100%)]">
          <div className="flex flex-col items-center gap-3 px-6 text-center">
            <div className="rounded-2xl border border-primary/20 bg-[#071c16]/35 p-4 shadow-[0_0_0_1px_rgba(117,201,232,0.06)]">
              <Package className="size-8 text-primary/85" aria-hidden="true" />
            </div>
            <span className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
              DoomMart Digital Asset
            </span>
          </div>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071c16]/55 via-transparent to-[#071c16]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
      />

      <div className="absolute top-4 left-4 z-10">
        {fileType ? <ProductFileBadge fileType={fileType} /> : null}
      </div>

      <div className="absolute top-4 right-4 z-10">
        <WishlistButton productName={name} />
      </div>
    </div>
  );
}
