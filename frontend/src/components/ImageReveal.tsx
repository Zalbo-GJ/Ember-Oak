"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";

/**
 * Wipes an image in with a clip-path as it scrolls into view, then drifts it
 * slightly for parallax depth. Content is fully visible without JS.
 */
export default function ImageReveal({
  children,
  className = "",
  parallax = 8,
}: {
  children: React.ReactNode;
  className?: string;
  parallax?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = ref.current!;
      const inner = el.firstElementChild as HTMLElement;
      gsap.fromTo(
        el,
        { clipPath: "inset(12% 8% 12% 8%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        },
      );
      gsap.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      if (parallax) {
        gsap.fromTo(
          inner,
          { yPercent: -parallax / 2 },
          { yPercent: parallax / 2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      }
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {/* Oversized by 10% so the parallax drift never exposes an edge. */}
      <div className="absolute inset-x-0 -top-[5%] h-[110%] will-change-transform">{children}</div>
    </div>
  );
}
