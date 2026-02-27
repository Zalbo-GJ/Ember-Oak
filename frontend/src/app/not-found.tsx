import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="relative isolate -mt-px overflow-hidden bg-espresso text-cream">
      <Image src="/images/site/beans-texture.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso via-espresso/70 to-espresso/40" />
      <div className="mx-auto flex min-h-[70svh] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 lg:px-8">
        <p className="eyebrow text-gold">Error 404</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl font-light tracking-tight sm:text-7xl">
          This cup came back <span className="italic text-gold">empty.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-cream/75">
          The page you&rsquo;re after has moved, sold out, or never existed. Let&rsquo;s get you back to something worth brewing.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-gold">
            Browse the shop <ArrowRightIcon />
          </Link>
          <Link href="/" className="inline-flex items-center rounded-full border border-cream/30 px-7 py-3.5 text-sm font-medium transition-colors hover:border-cream">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
