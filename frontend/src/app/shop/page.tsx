import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ActiveFilters from "@/components/shop/ActiveFilters";
import { FilterProvider, ResultsShell } from "@/components/shop/FilterContext";
import FilterPanel from "@/components/shop/FilterPanel";
import Toolbar from "@/components/shop/Toolbar";
import { api, type Category, type Facets, type Paginated, type Product } from "@/lib/api";

export const metadata: Metadata = { title: "Shop" };

const BANNERS: Record<string, string> = {
  "single-origin": "/images/site/hands-beans.jpg",
  blends: "/images/site/latte-art.jpg",
  "brew-gear": "/images/site/pour.jpg",
  merch: "/images/site/cafe.jpg",
};

type Search = Record<string, string | undefined>;
const PASS_THROUGH = ["category", "origin", "process", "roast", "min_price", "max_price"];

export default async function Shop({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const params = new URLSearchParams();
  if (sp.q) params.set("search", sp.q);
  for (const k of PASS_THROUGH) if (sp[k]) params.set(k, sp[k]!);
  if (sp.in_stock) params.set("in_stock", "true");
  const facetQuery = params.toString();
  params.set("ordering", sp.sort ?? "-created_at");
  params.set("page", sp.page ?? "1");

  const [data, facets, categories] = await Promise.all([
    api<Paginated<Product>>(`/products/?${params}`).catch(() => null),
    api<Facets>(`/products/facets/?${facetQuery}`).catch(() => null),
    api<Category[]>("/categories/").catch(() => []),
  ]);

  const selectedCats = (sp.category ?? "").split(",").filter(Boolean);
  const single = selectedCats.length === 1 ? categories.find((c) => c.slug === selectedCats[0]) : undefined;
  const banner = (single && BANNERS[single.slug]) || "/images/site/beans-texture.jpg";
  const page = Number(sp.page ?? 1);
  const pages = data ? Math.max(1, Math.ceil(data.count / 12)) : 1;
  const pageHref = (n: number) => {
    const p = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    p.set("page", String(n));
    return `/shop?${p}`;
  };

  return (
    <FilterProvider>
      <section className="relative isolate overflow-hidden bg-espresso text-cream">
        <Image src={banner} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/90 via-espresso/60 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
          <p className="eyebrow text-gold">{single ? "Collection" : "The shop"}</p>
          <h1 className="mt-4 font-display text-5xl font-light tracking-tight sm:text-7xl">
            {single?.name ?? <>Shop <span className="italic text-gold">all</span></>}
          </h1>
          <p className="mt-4 max-w-md text-cream/80">{single?.description ?? "Specialty coffee, roasted to order, and the tools to brew it well."}</p>
        </div>
      </section>

      {/* Quick category tabs */}
      <nav aria-label="Categories" className="sticky top-[72px] z-30 border-b border-line bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:px-10">
          {[{ slug: "", name: "All" }, ...categories].map((c) => {
            const active = c.slug ? selectedCats.length === 1 && selectedCats[0] === c.slug : selectedCats.length === 0;
            return (
              <Link
                key={c.slug || "all"}
                href={c.slug ? `/shop?category=${c.slug}` : "/shop"}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={`relative shrink-0 px-4 py-4 text-sm transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {c.name}
                <span className={`absolute inset-x-4 bottom-0 h-0.5 origin-left bg-ink transition-transform duration-500 ease-out-soft ${active ? "scale-x-100" : "scale-x-0"}`} />
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        {!data || !facets ? (
          <p className="text-muted">Couldn&apos;t reach the store API.</p>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-14">
            <aside className="hidden lg:block" aria-label="Filters">
              <div className="sticky top-36 max-h-[calc(100svh-10rem)] overflow-y-auto overscroll-contain pb-6 pr-2 [scrollbar-width:thin]" data-lenis-prevent>
                <div className="flex items-baseline justify-between border-b border-line pb-4">
                  <h2 className="font-display text-2xl">Filters</h2>
                </div>
                <FilterPanel facets={facets} />
              </div>
            </aside>

            <div className="min-w-0">
              <Toolbar facets={facets} count={data.count} />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted" aria-live="polite">
                  <span className="font-medium text-ink">{data.count}</span> {data.count === 1 ? "product" : "products"}
                </p>
              </div>
              <div className="mt-4"><ActiveFilters facets={facets} /></div>

              <h2 className="sr-only">Products</h2>
              <ResultsShell>
                {data.results.length === 0 ? (
                  <div className="py-24 text-center">
                    <p className="font-display text-4xl font-light">Nothing matches <span className="italic">those filters.</span></p>
                    <p className="mt-3 text-muted">Try removing a filter or widening the price range.</p>
                    <Link href="/shop" className="mt-8 inline-block rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream">Clear all filters</Link>
                  </div>
                ) : (
                  <>
                    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 xl:grid-cols-3">
                      {data.results.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 3} />)}
                    </div>
                    {pages > 1 && (
                      <nav className="mt-16 flex justify-center gap-2" aria-label="Pagination">
                        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                          <Link
                            key={n}
                            href={pageHref(n)}
                            aria-current={n === page ? "page" : undefined}
                            className={`grid size-11 place-items-center rounded-full border text-sm transition-colors ${n === page ? "border-ink bg-ink text-cream" : "border-line hover:border-ink"}`}
                          >
                            {n}
                          </Link>
                        ))}
                      </nav>
                    )}
                  </>
                )}
              </ResultsShell>
            </div>
          </div>
        )}
      </div>
    </FilterProvider>
  );
}
