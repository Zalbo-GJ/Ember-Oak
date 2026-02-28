"use client";

import { useEffect, useRef, useState } from "react";
import type { Facets } from "@/lib/api";
import { ChevronDownIcon, CloseIcon } from "../Icons";
import { useFilters } from "./FilterContext";
import FilterPanel from "./FilterPanel";

const SORTS = [
  ["-created_at", "Newest"],
  ["-average_rating", "Top rated"],
  ["price", "Price: low to high"],
  ["-price", "Price: high to low"],
  ["name", "Name A–Z"],
];

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  );
}

export default function Toolbar({ facets, count }: { facets: Facets; count: number }) {
  const { params, set, activeCount, isPending, clearAll } = useFilters();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [sheet, setSheet] = useState(false);
  const first = useRef(true);
  const urlQ = params.get("q") ?? "";

  // Debounced search-as-you-type.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (q === urlQ) return;
    const id = setTimeout(() => set({ q: q.trim() || null }), 350);
    return () => clearTimeout(id);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setQ(urlQ), [urlQ]);

  useEffect(() => {
    if (!sheet) return;
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    return () => {
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-full sm:basis-64">
          <span className="sr-only">Search products</span>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"><SearchIcon /></span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search origin, tasting notes, gear…"
            className="h-12 w-full rounded-full border border-line bg-paper pl-11 pr-11 text-sm transition-colors [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink">
              <CloseIcon size={16} />
            </button>
          )}
        </label>

        <button
          onClick={() => setSheet(true)}
          className="inline-flex h-12 flex-none items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 text-sm font-medium transition-colors hover:border-ink lg:hidden"
          aria-haspopup="dialog"
        >
          <SlidersIcon /> Filters
          {activeCount > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[0.7rem] text-cream">{activeCount}</span>}
        </button>

        <label className="relative min-w-0 flex-1 sm:flex-none">
          <span className="sr-only">Sort by</span>
          <select
            value={params.get("sort") ?? "-created_at"}
            onChange={(e) => set({ sort: e.target.value === "-created_at" ? null : e.target.value })}
            className="h-12 w-full appearance-none rounded-full border border-line bg-paper pl-5 pr-11 text-sm transition-colors hover:border-ink"
          >
            {SORTS.map(([v, l]) => <option key={v} value={v}>Sort: {l}</option>)}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
        </label>
      </div>

      {/* Mobile filter sheet */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sheet ? "" : "pointer-events-none"}`} aria-hidden={!sheet}>
        <div onClick={() => setSheet(false)} className={`absolute inset-0 bg-espresso/50 transition-opacity duration-500 ${sheet ? "opacity-100" : "opacity-0"}`} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          inert={!sheet}
          className={`absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col rounded-t-3xl bg-cream shadow-2xl transition-transform duration-500 ease-out-soft ${sheet ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-line" aria-hidden />
          <div className="flex items-center justify-between px-5 pb-2 pt-3">
            <h2 className="font-display text-2xl">Filters</h2>
            <button onClick={() => setSheet(false)} aria-label="Close filters" className="grid size-11 place-items-center rounded-full hover:bg-surface"><CloseIcon /></button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5" data-lenis-prevent>
            <FilterPanel facets={facets} />
          </div>
          <div className="flex gap-3 border-t border-line bg-paper p-4">
            <button onClick={clearAll} disabled={!activeCount} className="h-12 flex-1 rounded-full border border-line text-sm font-medium disabled:opacity-40">Clear all</button>
            <button onClick={() => setSheet(false)} className="h-12 flex-[2] rounded-full bg-ink text-sm font-medium text-cream">
              {isPending ? "Updating…" : `Show ${count} ${count === 1 ? "result" : "results"}`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
