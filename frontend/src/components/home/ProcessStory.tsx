"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CupIcon, FlameIcon, LeafIcon } from "@/components/Icons";

const STEPS = [
  {
    icon: LeafIcon,
    title: "Sourced at origin",
    copy: "We buy direct from fourteen farms and cooperatives we visit every harvest, paying on average 2.4× the Fair Trade minimum. Every lot is traceable to the hillside it grew on.",
    image: "/images/site/cherries.jpg",
    alt: "Coffee cherries ripening on the branch",
  },
  {
    icon: FlameIcon,
    title: "Roasted to order",
    copy: "Each lot gets its own roast profile on our 15 kg drum roaster. We roast in small runs only after you order, so nothing sits on a shelf.",
    image: "/images/site/roasting-scoop.jpg",
    alt: "A roaster checking the colour of beans mid-roast",
  },
  {
    icon: CupIcon,
    title: "Cupped, every day",
    copy: "Every batch is tasted on the cupping table before it leaves the roastery. If it isn’t right, it doesn’t ship. Simple as that.",
    image: "/images/site/cupping.jpg",
    alt: "Rows of cups laid out for a morning cupping session",
  },
];

/** Scroll-driven story: the image column stays pinned and crossfades as each step comes into focus. */
export default function ProcessStory() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid lg:grid-cols-2 lg:gap-20">
      <div className="hidden lg:sticky lg:top-24 lg:block lg:h-[calc(100svh-8rem)] lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm lg:aspect-auto lg:h-full">
          {STEPS.map((s, i) => (
            <Image
              key={s.image}
              src={s.image}
              alt={s.alt}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className={`object-cover transition-[opacity,transform] duration-[1.2s] ease-out-soft ${i === active ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-espresso/80 to-transparent p-6 text-cream">
            <span className="font-display text-7xl font-light leading-none tabular-nums">0{active + 1}</span>
            <div className="flex gap-1.5 pb-2" aria-hidden>
              {STEPS.map((_, i) => (
                <span key={i} className={`h-1 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-gold" : "w-3 bg-cream/40"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ol className="lg:py-[18vh]">
        {STEPS.map(({ icon: Icon, title, copy, image, alt }, i) => (
          <li
            key={title}
            ref={(el) => { refs.current[i] = el; }}
            data-index={i}
            className={`border-t border-cream/15 py-12 transition-opacity duration-700 lg:min-h-[60vh] lg:py-16 ${i === active ? "opacity-100" : "lg:opacity-35"}`}
          >
            <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-sm lg:hidden">
              <Image src={image} alt={alt} fill sizes="100vw" className="object-cover" />
            </div>
            <div className="flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-full border border-gold/40 text-gold"><Icon /></span>
              <span className="eyebrow text-cream/60">Step 0{i + 1}</span>
            </div>
            <h3 className="mt-8 font-display text-4xl font-light sm:text-5xl">{title}</h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-cream/75">{copy}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
