import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AddToCart from "@/components/AddToCart";
import PurchaseOptions from "@/components/PurchaseOptions";
import { CupIcon, FlameIcon, PlusIcon, TruckIcon } from "@/components/Icons";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed, { TrackView } from "@/components/RecentlyViewed";
import WishlistButton from "@/components/WishlistButton";
import ZoomImage from "@/components/ZoomImage";
import RoastMeter from "@/components/RoastMeter";
import Stars from "@/components/Stars";
import { api, ApiError, money, type Paginated, type Product } from "@/lib/api";
import ReviewForm from "./ReviewForm";

type Props = { params: Promise<{ slug: string }> };

async function getProduct(slug: string) {
  try {
    return await api<Product>(`/products/${slug}/`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return { title: p.name, description: p.tagline, openGraph: p.image ? { images: [p.image] } : undefined };
}

const BREW: Record<string, [string, string][]> = {
  coffee: [
    ["Pour-over", "15 g coffee · 250 g water at 94°C · medium-fine · 3:00"],
    ["Espresso", "18 g in · 38 g out · 27–30 seconds"],
    ["French press", "30 g coffee · 500 g water · coarse · 4:00, then plunge"],
  ],
};

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  const related = await api<Paginated<Product>>(`/products/?category=${product.category.slug}`)
    .then((r) => r.results.filter((p) => p.id !== product.id).slice(0, 4))
    .catch(() => []);
  const isCoffee = Boolean(product.origin);
  const details = [
    ["Origin", product.origin],
    ["Producer", product.producer],
    ["Process", product.process],
    ["Altitude", product.altitude],
    ["Weight", product.weight],
  ].filter(([, v]) => v);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-10">
      <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.2em] text-muted">
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-surface">
            <ZoomImage product={{ ...product, category: product.category.slug }} sizes="(min-width: 1024px) 55vw, 100vw" priority />
          </div>
        </div>

        <div className="lg:py-4">
          <p className="eyebrow text-ember">{product.origin || product.category.name}</p>
          <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] tracking-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-lg text-muted">{product.tagline}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <p className="font-display text-3xl">{money(product.price)}</p>
            {product.weight && <p className="text-sm text-muted">{product.weight}</p>}
            {product.average_rating && (
              <a href="#reviews" className="flex items-center gap-2 text-sm text-muted hover:text-ink">
                <Stars rating={product.average_rating} size={15} /> {product.average_rating.toFixed(1)} · {product.review_count} review{product.review_count === 1 ? "" : "s"}
              </a>
            )}
          </div>

          {product.tasting_notes && (
            <div className="mt-8">
              <p className="eyebrow text-muted">Tasting notes</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {product.tasting_notes.split(",").map((n) => (
                  <li key={n} className="rounded-full border border-line bg-paper px-4 py-1.5 font-display text-base italic">{n.trim()}</li>
                ))}
              </ul>
            </div>
          )}

          {product.roast_level && <div className="mt-8 max-w-sm"><RoastMeter level={product.roast_level} /></div>}

          <div className="mt-10 border-t border-line pt-8">
            <Suspense fallback={<AddToCart product={product} />}><PurchaseOptions product={product} /></Suspense>
          </div>
          <div className="mt-4"><WishlistButton product={product} variant="inline" /></div>

          <ul className="mt-8 grid gap-3 text-sm text-muted sm:grid-cols-3">
            <li className="flex items-center gap-2"><FlameIcon size={18} className="text-ember" /> Roasted to order</li>
            <li className="flex items-center gap-2"><TruckIcon size={18} className="text-ember" /> Ships in 48h</li>
            <li className="flex items-center gap-2"><CupIcon size={18} className="text-ember" /> Free over $50</li>
          </ul>

          <p className="mt-10 text-lg leading-relaxed text-ink/85">{product.description}</p>

          <div className="mt-10 divide-y divide-line border-y border-line">
            {details.length > 0 && (
              <Accordion title="The details" open>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                  {details.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-muted">{k}</dt>
                      <dd className="mt-1 font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Accordion>
            )}
            {isCoffee && (
              <Accordion title="How to brew it">
                <dl className="space-y-4 text-sm">
                  {BREW.coffee.map(([k, v]) => (
                    <div key={k} className="flex flex-col gap-1 sm:flex-row sm:gap-6">
                      <dt className="w-28 shrink-0 font-medium">{k}</dt>
                      <dd className="text-muted">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Accordion>
            )}
            <Accordion title="Shipping & returns">
              <p className="text-sm leading-relaxed text-muted">
                Orders ship within 48 hours of roasting. Free standard shipping over $50, otherwise a flat $6. Unopened gear can be returned within 30 days.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <section id="reviews" className="mt-28 grid scroll-mt-24 gap-12 border-t border-line pt-16 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="eyebrow text-ember">Reviews</p>
          <h2 className="mt-3 font-display text-4xl font-light">What people are <span className="italic">saying</span></h2>
          {product.reviews?.length ? (
            <ul className="mt-8 divide-y divide-line">
              {product.reviews.map((r) => (
                <li key={r.id} className="py-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars rating={r.rating} />
                    <span className="text-sm font-medium">{r.username}</span>
                    <span className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
                  </div>
                  {r.comment && <p className="mt-3 font-display text-xl font-light leading-snug">&ldquo;{r.comment}&rdquo;</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-muted">No reviews yet. Be the first to share how you brewed it.</p>
          )}
        </div>
        <ReviewForm slug={product.slug} />
      </section>

      {related.length > 0 && (
        <section className="mt-28">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-4xl font-light">You may <span className="italic">also like</span></h2>
            <Link href={`/shop?category=${product.category.slug}`} className="hidden text-sm font-medium sm:block">
              <span className="border-b border-ink pb-0.5">View all</span>
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <RecentlyViewed exclude={product.id} className="mt-28" />
      <TrackView product={product} />
    </div>
  );
}

function Accordion({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-2" open={open}>
      <summary className="flex min-h-12 list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <PlusIcon className="transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <div className="pb-6 pt-2">{children}</div>
    </details>
  );
}
