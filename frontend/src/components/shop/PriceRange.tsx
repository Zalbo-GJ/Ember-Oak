"use client";

import { useEffect, useRef, useState } from "react";
import { money } from "@/lib/api";

/** Two-thumb price slider. Commits shortly after the user stops moving it, so the URL isn't rewritten on every step. */
export default function PriceRange({
  bounds,
  value,
  onCommit,
}: {
  bounds: { min: number; max: number };
  value: [number | null, number | null];
  onCommit: (min: number | null, max: number | null) => void;
}) {
  const lo = Math.floor(bounds.min);
  const hi = Math.ceil(bounds.max);
  const [range, setRange] = useState<[number, number]>([value[0] ?? lo, value[1] ?? hi]);
  const dirty = useRef(false);
  const [vMin, vMax] = value;

  // Sync from the URL (back/forward, chip removal), but never over an in-progress drag.
  useEffect(() => {
    if (!dirty.current) setRange([vMin ?? lo, vMax ?? hi]);
  }, [vMin, vMax, lo, hi]);

  useEffect(() => {
    if (!dirty.current) return;
    const id = setTimeout(() => {
      dirty.current = false;
      onCommit(range[0] <= lo ? null : range[0], range[1] >= hi ? null : range[1]);
    }, 450);
    return () => clearTimeout(id);
  }, [range]); // eslint-disable-line react-hooks/exhaustive-deps

  const pct = (v: number) => (hi === lo ? 0 : ((v - lo) / (hi - lo)) * 100);
  const thumb =
    "pointer-events-none absolute inset-x-0 top-1/2 h-0 w-full -translate-y-1/2 appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-paper [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-paper [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:transition-transform active:[&::-webkit-slider-thumb]:scale-110";

  return (
    <div>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink"
          style={{ left: `${pct(range[0])}%`, right: `${100 - pct(range[1])}%` }}
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={1}
          value={range[0]}
          aria-label="Minimum price"
          aria-valuetext={money(range[0])}
          onChange={(e) => {
            dirty.current = true;
            setRange([Math.min(Number(e.target.value), range[1] - 1), range[1]]);
          }}
          className={thumb}
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={1}
          value={range[1]}
          aria-label="Maximum price"
          aria-valuetext={money(range[1])}
          onChange={(e) => {
            dirty.current = true;
            setRange([range[0], Math.max(Number(e.target.value), range[0] + 1)]);
          }}
          className={thumb}
        />
      </div>
      <div className="mt-3 flex items-center justify-between text-sm tabular-nums">
        <span className="rounded-full border border-line bg-paper px-3 py-1">{money(range[0])}</span>
        <span className="text-muted">to</span>
        <span className="rounded-full border border-line bg-paper px-3 py-1">{money(range[1])}</span>
      </div>
    </div>
  );
}
