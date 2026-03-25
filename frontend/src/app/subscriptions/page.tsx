import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, CalendarIcon, CupIcon, FlameIcon, PlusIcon, RepeatIcon, TruckIcon } from "@/components/Icons";
import ImageReveal from "@/components/ImageReveal";
import ProductImage from "@/components/ProductImage";
import RoastMeter from "@/components/RoastMeter";
import { api, money, subscriptionPrice, type Paginated, type Product } from "@/lib/api";

export const metadata: Metadata = {
  title: "Coffee subscriptions",
  description: "Freshly roasted specialty coffee on your schedule. 10% off every bag, free shipping, skip or cancel any time.",
};

const STEPS = [
  { Icon: CupIcon, title: "Pick your coffee", body: "Any single origin or blend, in the grind that suits your brewer." },
  { Icon: CalendarIcon, title: "Set your rhythm", body: "Weekly, every two weeks or every four. One bag or five." },
  { Icon: FlameIcon, title: "We roast to order", body: "Your beans leave the roaster within 48 hours of each delivery date." },
];

const FAQ = [
  ["Can I skip a delivery?", "Yes. Skip the next one from your account and we move it back by one cycle. Pause indefinitely if you're travelling."],
  ["Can I change my coffee?", "Any time. Swap to a different coffee, grind, size or cadence and the change applies from the next roast."],
  ["Is there a minimum commitment?", "None. Cancel in one click from your account, before or after your first delivery."],
  ["How is it billed?", "You pay per delivery, at 10% off the shop price, with free shipping. Payments run through Stripe Billing when it's enabled."],
];

export default async function SubscriptionsPage() {
  const coffees = await api<Paginated<Product>>("/products/?roast=1,2,3,4,5&in_stock=1&page_size=48&ordering=-average_rating")
    .then((r) => r.results)
    .catch(() => [] as Product[]);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-espresso text-cream">
        <Image src="/images/site/roasting-scoop.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso via-espresso/75 to-espresso/20" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-10">
          <p className="eyebrow text-gold">Subscriptions</p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl font-light leading-[1.02] tracking-tight sm:text-7xl">
            Never run out of <span className="italic text-gold">good coffee.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-cream/75">
            Freshly roasted beans on your schedule, at 10% off every bag with free shipping. Skip, swap or cancel whenever you like.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#choose" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cream px-7 text-sm font-medium text-ink transition-colors hover:bg-gold">
              Choose your coffee <ArrowRightIcon />
            </a>
            <a href="#faq" className="inline-flex min-h-12 items-center rounded-full border border-cream/30 px-7 text-sm font-medium transition-colors hover:border-cream">How it works</a>
          </div>
          <ul className="mt-14 flex flex-wrap gap-x-10 gap-y-3 text-sm text-cream/80">
            <li className="flex items-center gap-2"><RepeatIcon size={17} className="text-gold" /> 10% off every delivery</li>
            <li className="flex items-center gap-2"><TruckIcon size={17} className="text-gold" /> Free shipping, always</li>
            <li className="flex items-center gap-2"><CalendarIcon size={17} className="text-gold" /> Skip or cancel any time</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10">
        <h2 id="how" className="sr-only">How it works</h2>
        <ol className="grid gap-10 md:grid-cols-3">
          {STEPS.map(({ Icon, title, body }, i) => (
            <li key={title} data-reveal className="border-t border-line pt-8">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-full bg-surface text-ember"><Icon size={22} /></span>
                <span className="font-display text-5xl font-light text-line">0{i + 1}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="choose" aria-labelledby="choose-heading" className="scroll-mt-24 bg-paper py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-ember">Subscription coffees</p>
              <h2 id="choose-heading" className="mt-3 font-display text-4xl font-light tracking-tight sm:text-5xl">Choose your <span className="italic">regular</span></h2>
            </div>
            <p className="max-w-sm text-muted">Not sure? Start with a bag of the house espresso. You can swap coffees before any delivery.</p>
          </div>
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {coffees.map((p) => (
              <li key={p.id} className="group">
                <Link href={`/products/${p.slug}?subscribe=1`} className="block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface">
                    <ProductImage
                      product={{ ...p, category: p.category.slug }}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="transition duration-[1.2s] ease-out-soft group-hover:scale-[1.04]"
                    />
                    <span className="eyebrow absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1.5 text-[0.62rem] text-ember backdrop-blur">Save 10%</span>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="eyebrow text-[0.62rem] text-muted">{p.origin || p.category.name}</p>
                      <h3 className="mt-1.5 font-display text-2xl leading-snug group-hover:underline group-hover:underline-offset-4">{p.name}</h3>
                      <p className="mt-1 text-sm text-muted">{p.tasting_notes}</p>
                    </div>
                    <p className="shrink-0 text-right tabular-nums">
                      <span className="block text-sm text-muted line-through">{money(p.price)}</span>
                      <span className="block text-lg">{money(subscriptionPrice(p.price))}</span>
                    </p>
                  </div>
                  {p.roast_level && <div className="mt-4 max-w-56"><RoastMeter level={p.roast_level} /></div>}
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium">
                    <span className="border-b border-ink pb-0.5">Subscribe</span> <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="mx-auto grid max-w-7xl scroll-mt-24 gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-10">
        <ImageReveal className="aspect-[4/5] rounded-sm lg:aspect-auto" parallax={8}>
          <Image src="/images/site/pour.jpg" alt="Coffee being poured over a dripper" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </ImageReveal>
        <div>
          <p className="eyebrow text-muted">Good to know</p>
          <h2 id="faq-heading" className="mt-3 font-display text-4xl font-light tracking-tight sm:text-5xl">Questions, <span className="italic">answered</span></h2>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {FAQ.map(([q, a], i) => (
              <details key={q} className="group py-2" open={i === 0}>
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <PlusIcon className="shrink-0 transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="pb-5 leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
          <Link href="/account/subscriptions" className="mt-10 inline-flex items-center gap-2 text-sm font-medium">
            <span className="border-b border-ink pb-0.5">Manage an existing subscription</span> <ArrowRightIcon />
          </Link>
        </div>
      </section>
    </>
  );
}
