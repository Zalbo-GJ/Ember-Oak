import Link from "next/link";
import { money, type Product } from "@/lib/api";
import ProductImage from "./ProductImage";
import QuickAdd from "./QuickAdd";
import Stars from "./Stars";
import WishlistButton from "./WishlistButton";

export default function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const soldOut = product.stock === 0;
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-surface">
        <Link href={`/products/${product.slug}`} aria-label={product.name} className="absolute inset-0 z-0">
          <ProductImage
            product={{ ...product, category: product.category.slug }}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            priority={priority}
            className={`transition duration-[1.2s] ease-out-soft group-hover:scale-[1.04] ${soldOut ? "grayscale-[60%]" : ""}`}
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5 md:max-w-[calc(100%-4.5rem)]">
          {soldOut && <span className="eyebrow rounded-full bg-espresso whitespace-nowrap px-3 py-1.5 text-[0.62rem] text-cream">Sold out</span>}
          {!soldOut && product.stock <= 10 && (
            <span className="eyebrow rounded-full bg-paper/90 whitespace-nowrap px-3 py-1.5 text-[0.62rem] text-ink backdrop-blur">Only {product.stock} left</span>
          )}
          {product.is_featured && !soldOut && product.stock > 10 && (
            <span className="eyebrow rounded-full bg-paper/90 whitespace-nowrap px-3 py-1.5 text-[0.62rem] text-ink backdrop-blur">Staff pick</span>
          )}
        </div>
        <WishlistButton product={product} />
        <QuickAdd product={product} />
      </div>
      <div className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-[0.62rem] text-muted">{product.origin || product.category.name}</p>
          <h3 className="mt-1.5 font-display text-lg leading-snug text-ink">
            <Link href={`/products/${product.slug}`} className="hover:underline hover:underline-offset-4">{product.name}</Link>
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted">{product.tasting_notes || product.tagline}</p>
          {product.average_rating && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
              <Stars rating={product.average_rating} size={12} /> ({product.review_count})
            </p>
          )}
        </div>
        <p className="shrink-0 tabular-nums text-ink">{money(product.price)}</p>
      </div>
    </article>
  );
}
