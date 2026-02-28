import Image from "next/image";
import Link from "next/link";
import CoffeeFinder from "@/components/home/CoffeeFinder";
import Carousel from "@/components/home/Carousel";
import Hero from "@/components/home/Hero";
import ProcessStory from "@/components/home/ProcessStory";
import { ArrowRightIcon, FlameIcon, TruckIcon } from "@/components/Icons";
import ImageReveal from "@/components/ImageReveal";
import Magnetic from "@/components/Magnetic";
import Newsletter from "@/components/Newsletter";
import Stars from "@/components/Stars";
import { api, type Paginated, type Product } from "@/lib/api";

const ORIGINS = ["Ethiopia", "Colombia", "Kenya", "Guatemala", "Sumatra", "Brazil", "Peru", "Mexico"];

const COLLECTIONS = [
  { title: "Single origin", count: "05", copy: "Traceable lots, roasted light to show where they’re from.", href: "/shop?category=single-origin", image: "/images/site/hands-beans.jpg" },
  { title: "Blends", count: "03", copy: "Balanced, dependable and made for milk.", href: "/shop?category=blends", image: "/images/site/latte-art.jpg" },
  { title: "Brew gear", count: "04", copy: "The tools our baristas use every day.", href: "/shop?category=brew-gear", image: "/images/site/pour.jpg" },
];

const QUOTES = [
  { quote: "The Ethiopia tastes like blueberry jam. I’ve stopped buying coffee anywhere else.", name: "Maya R.", detail: "Subscriber since 2024" },
  { quote: "Beautifully roasted, beautifully packed, and it arrived two days after roasting.", name: "Daniel K.", detail: "Verified buyer" },
  { quote: "Their Ember House espresso is forgiving to dial in and tastes incredible in a flat white.", name: "Priya S.", detail: "Home barista" },
];

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as React.CSSProperties;

export default async function Home() {
  const all = await api<Paginated<Product>>("/products/?page_size=48").catch(() => null);
  const products = all?.results ?? [];
  const rail = [...products].sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || (b.average_rating ?? 0) - (a.average_rating ?? 0)).filter((p) => p.stock > 0).slice(0, 8);

  return (
    <>
      <Hero />

      {/* Origins marquee */}
      <div className="group overflow-hidden border-b border-line bg-paper py-7" aria-label={`Origins: ${ORIGINS.join(", ")}`}>
        <div className="flex w-max animate-marquee gap-14 pr-14 group-hover:[animation-play-state:paused]" aria-hidden>
          {[...ORIGINS, ...ORIGINS].map((o, i) => (
            <span key={i} className="flex items-center gap-14 font-display text-3xl font-light italic text-ink/75 sm:text-4xl">
              {o} <span className="text-lg not-italic text-ember">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Collection rail */}
      <section className="mx-auto max-w-7xl overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-reveal>
          <div>
            <p className="eyebrow text-ember">The collection</p>
            <h2 className="mt-4 font-display text-5xl font-light tracking-tight sm:text-7xl">This season&apos;s <span className="italic">favourites</span></h2>
          </div>
          <Link href="/shop" className="group inline-flex items-center gap-2 text-sm font-medium text-ink">
            <span className="border-b border-ink pb-0.5">Shop everything</span> <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-14" data-reveal style={delay(150)}>
          {rail.length ? (
            <Carousel products={rail} />
          ) : (
            <p className="rounded-xl bg-surface p-4 text-sm text-muted">The store API isn&apos;t reachable. Start the Django server on port 8000 (see README).</p>
          )}
        </div>
      </section>

      {/* Story */}
      <section id="story" className="scroll-mt-24 bg-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-2 lg:gap-24 lg:px-10">
          <div className="relative">
            <ImageReveal className="aspect-[4/5] rounded-sm" parallax={10}>
              <Image src="/images/site/harvest.jpg" alt="Hands picking ripe red coffee cherries from the branch" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </ImageReveal>
            <div className="absolute -bottom-12 -right-4 hidden w-56 rounded-sm border-8 border-paper shadow-2xl sm:block lg:-right-14 lg:w-64">
              <ImageReveal className="aspect-square" parallax={0}>
                <Image src="/images/site/barista.jpg" alt="A barista pouring latte art" fill sizes="256px" className="object-cover" />
              </ImageReveal>
            </div>
          </div>
          <div>
            <p className="eyebrow text-ember" data-reveal>Our story</p>
            <h2 className="mt-4 font-display text-5xl font-light leading-[1.02] tracking-tight sm:text-6xl" data-reveal style={delay(100)}>
              Every cup begins with <span className="italic">a single cherry.</span>
            </h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted" data-reveal style={delay(200)}>
              <p>
                Ember &amp; Oak started in a converted timber workshop with one small roaster and a simple idea: coffee should taste of the place it was grown, and the people who grow it should be paid what it&apos;s worth.
              </p>
              <p>Today we work with fourteen partner farms across three continents, visit them every harvest, and roast every bag to order.</p>
            </div>
            <figure className="mt-10 border-l-2 border-ember pl-6" data-reveal style={delay(300)}>
              <blockquote className="font-display text-2xl italic leading-snug">&ldquo;We roast to reveal the farm, never to hide it.&rdquo;</blockquote>
              <figcaption className="mt-3 text-sm text-muted">Head roaster, Ember &amp; Oak</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Process, scroll-driven */}
      <section id="process" className="scroll-mt-24 bg-espresso py-24 text-cream sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl" data-reveal>
            <p className="eyebrow text-gold">From farm to cup</p>
            <h2 className="mt-4 font-display text-5xl font-light tracking-tight sm:text-7xl">
              Slow coffee, <span className="italic text-gold">done properly.</span>
            </h2>
          </div>
          <div className="mt-16"><ProcessStory /></div>
        </div>
      </section>

      {/* Finder */}
      <section id="finder" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-10" data-reveal>
        <CoffeeFinder products={products} />
      </section>

      {/* Collections */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end" data-reveal>
          <div>
            <p className="eyebrow text-ember">Explore</p>
            <h2 className="mt-4 font-display text-5xl font-light tracking-tight sm:text-7xl">Find your <span className="italic">cup</span></h2>
          </div>
        </div>
        <div className="mt-14 grid gap-4 sm:gap-6 md:grid-cols-3">
          {COLLECTIONS.map((c, i) => (
            <Link
              key={c.title}
              href={c.href}
              className="group relative isolate flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-sm p-8 text-cream"
              data-reveal
              style={delay(i * 120)}
            >
              <Image src={c.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="-z-10 object-cover transition duration-[1.6s] ease-out-soft group-hover:scale-110" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/90 via-espresso/25 to-espresso/10 transition-opacity duration-700 group-hover:opacity-90" />
              <span className="font-display text-sm tabular-nums text-cream/70">{c.count} products</span>
              <div>
                <h3 className="font-display text-4xl font-light">{c.title}</h3>
                <p className="mt-2 max-w-xs text-sm text-cream/80">{c.copy}</p>
                <span className="mt-6 inline-flex items-center gap-3 text-sm font-medium">
                  <span className="grid size-10 place-items-center rounded-full border border-cream/40 transition-all duration-500 group-hover:border-cream group-hover:bg-cream group-hover:text-ink">
                    <ArrowRightIcon />
                  </span>
                  Shop {c.title.toLowerCase()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-10">
          <div className="flex flex-col items-center text-center" data-reveal>
            <Stars rating={5} size={18} />
            <p className="mt-4 text-sm text-muted">Rated 4.9 out of 5 by 2,300+ customers</p>
          </div>
          <div className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
            {QUOTES.map((q, i) => (
              <figure key={q.name} className="text-center md:text-left" data-reveal style={delay(i * 100)}>
                <blockquote className="font-display text-2xl font-light leading-snug sm:text-[1.7rem]">&ldquo;{q.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-medium">{q.name}</span> <span className="text-muted">· {q.detail}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 sm:pt-32 lg:px-10">
        <div className="grid overflow-hidden rounded-sm bg-surface lg:grid-cols-2">
          <ImageReveal className="min-h-80 lg:min-h-[600px]" parallax={12}>
            <Image src="/images/site/beans-sack.jpg" alt="Freshly roasted beans in a burlap sack" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </ImageReveal>
          <div className="flex flex-col justify-center p-8 sm:p-14 lg:p-20" data-reveal>
            <p className="eyebrow text-ember">Join the roastery</p>
            <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] tracking-tight sm:text-6xl">
              First to taste <span className="italic">every new harvest.</span>
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-muted">
              Get early access to limited micro-lots, brewing guides from our baristas, and 10% off your first order.
            </p>
            <div className="mt-8"><Newsletter tone="light" /></div>
            <Link href="/subscriptions" className="group mt-6 inline-flex items-center gap-2 text-sm font-medium">
              <span className="border-b border-ink pb-0.5">Or subscribe to your favourite coffee and save 10%</span>
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </Link>
            <ul className="mt-10 grid gap-4 text-sm sm:grid-cols-2">
              <li className="flex items-center gap-3"><TruckIcon className="text-ember" /> Free shipping over $50</li>
              <li className="flex items-center gap-3"><FlameIcon className="text-ember" /> Roasted within 48 hours</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="mt-24 flex justify-center">
        <Magnetic strength={0.5}>
          <Link href="/shop" className="group grid size-40 place-items-center rounded-full bg-ink text-center text-sm font-medium text-cream transition-colors hover:bg-ember">
            <span>
              Shop
              <br />
              everything
              <ArrowRightIcon className="mx-auto mt-2 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </Magnetic>
      </div>
    </>
  );
}
