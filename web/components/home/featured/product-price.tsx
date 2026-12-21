import { formatPrice, getDiscountPercent } from "@/lib/home/products";

export function ProductPrice({
  price,
  originalPrice,
}: {
  price?: number | null;
  originalPrice?: number | null;
}) {
  const current = formatPrice(price);
  const original = formatPrice(originalPrice);
  const discount = getDiscountPercent(price, originalPrice);

  if (!current) {
    return (
      <div className="flex flex-col">
        <span className="text-sm font-medium text-muted-foreground">Price unavailable</span>
        {original && <span className="text-xs text-muted-foreground/70 line-through">{original}</span>}
      </div>
    );
  }

  return (
    <div className="flex items-baseline gap-2">
      <span className="text-[1.35rem] font-semibold tracking-tight text-[#c5a35b]">{current}</span>
      {original && originalPrice !== price && (
        <span className="text-sm text-muted-foreground/75 line-through">{original}</span>
      )}
      {discount !== null && (
        <span className="ml-1 text-[10px] font-medium tracking-wide text-[#75c9e8]">Save {discount}%</span>
      )}
    </div>
  );
}
