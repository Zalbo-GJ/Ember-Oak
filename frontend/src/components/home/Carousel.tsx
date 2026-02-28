"use client";

import { useEffect, useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { ArrowRightIcon } from "@/components/Icons";
import type { Product } from "@/lib/api";

/** Horizontal product rail: scroll-snap, arrow buttons, mouse drag and a progress bar. */
export default function Carousel({ products }: { products: Product[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });

  useEffect(() => {
    const el = track.current!;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const page = (dir: 1 | -1) => {
    const el = track.current!;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div>
      <div
        ref={track}
        data-lenis-prevent-wheel
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:gap-6 sm:scroll-px-6 sm:px-6 lg:-mx-10 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { active: true, moved: false, x: e.clientX, left: track.current!.scrollLeft };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.active) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 5) {
            d.moved = true;
            track.current!.style.scrollSnapType = "none";
            track.current!.scrollLeft = d.left - dx;
          }
        }}
        onPointerUp={() => {
          drag.current.active = false;
          track.current!.style.scrollSnapType = "";
        }}
        onPointerLeave={() => {
          drag.current.active = false;
          track.current!.style.scrollSnapType = "";
        }}
        onClickCapture={(e) => {
          // A drag should not count as a click on the product underneath.
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        role="region"
        aria-label="Featured products"
        tabIndex={0}
      >
        {products.map((p) => (
          <div key={p.id} className="w-[72%] shrink-0 snap-start select-none sm:w-[42%] lg:w-[calc((100%-4.5rem)/4)]" draggable={false}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      <div className="mt-10 flex items-center gap-6">
        <div className="h-px flex-1 bg-line" aria-hidden>
          <div className="h-px bg-ink transition-[width] duration-300" style={{ width: `${Math.max(12, progress * 100)}%` }} />
        </div>
        <div className="flex gap-2">
          <button onClick={() => page(-1)} disabled={edges.start} aria-label="Previous products" className="grid size-12 place-items-center rounded-full border border-line transition-colors hover:border-ink hover:bg-ink hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink">
            <ArrowRightIcon className="rotate-180" />
          </button>
          <button onClick={() => page(1)} disabled={edges.end} aria-label="Next products" className="grid size-12 place-items-center rounded-full border border-line transition-colors hover:border-ink hover:bg-ink hover:text-cream disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink">
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
