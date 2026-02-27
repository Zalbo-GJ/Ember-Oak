import Link from "next/link";
import Newsletter from "./Newsletter";

const COLUMNS = [
  { title: "Shop", links: [["Single origin", "/shop?category=single-origin"], ["Blends", "/shop?category=blends"], ["Brew gear", "/shop?category=brew-gear"], ["Merch", "/shop?category=merch"]] },
  { title: "Account", links: [["Sign in", "/login"], ["Create account", "/register"], ["My orders", "/orders"], ["Cart", "/cart"]] },
  { title: "Roastery", links: [["Our story", "/#story"], ["Sourcing", "/#process"], ["Shop all", "/shop"]] },
];

export default function Footer() {
  return (
    <footer className="mt-32 bg-espresso text-cream">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <p className="font-display text-4xl leading-tight sm:text-5xl">
              Letters from <span className="italic text-gold">the roastery.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/75">
              New harvests, limited lots and brewing notes, about twice a month. No noise.
            </p>
            <div className="mt-8"><Newsletter /></div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <h2 className="eyebrow text-gold">{c.title}</h2>
                <ul className="mt-5 space-y-3 text-sm">
                  {c.links.map(([label, href]) => (
                    <li key={label}><Link href={href} className="text-cream/75 transition-colors hover:text-cream">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p aria-hidden className="mt-20 select-none font-display text-[18vw] leading-none tracking-tighter text-cream/[0.07] lg:text-[13rem]">
          Ember &amp; Oak
        </p>
        <div className="mt-6 flex flex-col gap-3 border-t border-cream/15 pt-6 text-xs text-cream/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Ember &amp; Oak Coffee Roasters. A fictional brand built as a portfolio project.</p>
          <p>Next.js · Django REST · Stripe · Photography via Unsplash</p>
        </div>
      </div>
    </footer>
  );
}
