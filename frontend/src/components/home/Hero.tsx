"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRightIcon } from "@/components/Icons";
import Magnetic from "@/components/Magnetic";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";

const STATS = [
  { value: 14, suffix: "", label: "Partner farms", decimals: 0 },
  { value: 48, suffix: "h", label: "Roast to door", decimals: 0 },
  { value: 4.9, suffix: "", label: "Average rating", decimals: 1 },
];

function Words({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <span data-word className={`inline-block ${className}`}>{w}&nbsp;</span>
        </span>
      ))}
    </>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-hero-image]", { scale: 1.25, duration: 2.4, ease: "power3.out" }, 0)
        .from("[data-word]", { yPercent: 110, rotate: 4, duration: 1.4, stagger: 0.07 }, 0.25)
        .from("[data-hero-fade]", { y: 24, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.8);

      root.current!.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals);
        const obj = { v: 0 };
        tl.to(obj, { v: target, duration: 2, ease: "power2.out", onUpdate: () => { el.textContent = obj.v.toFixed(decimals); } }, 1.1);
      });

      // Parallax: the photo drifts and the copy lifts away as you scroll past.
      gsap.to("[data-hero-image]", { yPercent: 18, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to("[data-hero-copy]", { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-espresso text-cream">
      <div className="absolute inset-0 -z-10">
        <Image data-hero-image src="/images/site/hero-pourover.jpg" alt="" fill priority sizes="100vw" className="object-cover object-center opacity-85" />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso via-espresso/40 to-espresso/30" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_80%,rgba(22,16,12,0.7),transparent_60%)]" />

      <div data-hero-copy className="mx-auto w-full max-w-7xl px-4 pb-14 pt-40 sm:px-6 sm:pb-16 lg:px-10 lg:pb-20">
        <p data-hero-fade className="eyebrow text-gold">Small-batch roastery · Est. 2019</p>
        <h1 className="mt-6 max-w-5xl font-display text-[clamp(3.2rem,9vw,8.5rem)] font-light leading-[0.92] tracking-[-0.02em]">
          <Words text="Roasted for" />
          <br />
          <Words text="the ritual." className="italic text-gold" />
        </h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p data-hero-fade className="max-w-md text-lg leading-relaxed text-cream/80">
              Exceptional single-origin coffee from farms we know by name, roasted to order and on its way to you within 48 hours.
            </p>
            <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Link href="/shop?category=single-origin" className="group inline-flex items-center gap-3 rounded-full bg-cream px-8 py-4 text-sm font-medium text-ink transition-colors hover:bg-gold">
                  Shop the coffee <ArrowRightIcon className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link href="#finder" className="inline-flex items-center rounded-full border border-cream/40 px-8 py-4 text-sm font-medium text-cream transition-colors hover:border-cream hover:bg-cream/10">
                  Find your coffee
                </Link>
              </Magnetic>
            </div>
          </div>
          <dl data-hero-fade className="grid grid-cols-3 gap-8 border-t border-cream/20 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-4xl tabular-nums sm:text-5xl">
                  <span data-count={s.value} data-decimals={s.decimals}>{s.value.toFixed(s.decimals)}</span>
                  {s.suffix}
                </dd>
                <dd className="mt-1 text-[0.65rem] uppercase tracking-[0.22em] text-cream/60">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.6rem] uppercase tracking-[0.3em] text-cream/50 lg:flex" aria-hidden>
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-cream/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2s_ease-in-out_infinite] bg-cream" />
        </span>
      </div>
    </section>
  );
}
