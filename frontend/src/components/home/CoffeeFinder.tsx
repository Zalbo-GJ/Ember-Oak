"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/Icons";
import ProductImage from "@/components/ProductImage";
import RoastMeter from "@/components/RoastMeter";
import { money, type Product } from "@/lib/api";
import { useCart } from "@/lib/cart";

const QUESTIONS = [
  {
    key: "brew",
    title: "How do you brew?",
    options: [
      { id: "filter", label: "Pour-over or drip", hint: "Clarity and nuance" },
      { id: "espresso", label: "Espresso", hint: "Rich and concentrated" },
      { id: "milk", label: "Lattes & flat whites", hint: "Sweet with milk" },
      { id: "immersion", label: "French press or cold brew", hint: "Full and heavy" },
    ],
  },
  {
    key: "flavor",
    title: "What do you love in a cup?",
    options: [
      { id: "fruity", label: "Fruity & floral", hint: "Berries, citrus, jasmine" },
      { id: "sweet", label: "Sweet & balanced", hint: "Caramel, chocolate, nuts" },
      { id: "bold", label: "Bold & earthy", hint: "Cocoa, cedar, molasses" },
    ],
  },
  {
    key: "caffeine",
    title: "Caffeine?",
    options: [
      { id: "yes", label: "Yes, please", hint: "Full strength" },
      { id: "no", label: "Not after noon", hint: "Swiss Water decaf" },
    ],
  },
] as const;

type Answers = Partial<Record<(typeof QUESTIONS)[number]["key"], string>>;

function recommend(a: Answers): string {
  if (a.caffeine === "no") return "night-shift-decaf";
  if (a.flavor === "fruity") return a.brew === "espresso" || a.brew === "milk" ? "colombia-huila-pink-bourbon" : "ethiopia-guji-hambela";
  if (a.flavor === "bold") return a.brew === "immersion" ? "sumatra-gayo-wet-hulled" : "kenya-nyeri-aa";
  if (a.brew === "espresso" || a.brew === "milk") return "ember-house-espresso";
  return a.brew === "filter" ? "guatemala-huehuetenango" : "oak-room-breakfast";
}

export default function CoffeeFinder({ products }: { products: Product[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const { add } = useCart();
  const done = step >= QUESTIONS.length;
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
  let match = done ? bySlug[recommend(answers)] : undefined;
  // Fall back to a sibling if the ideal match is sold out.
  if (match && match.stock === 0) match = bySlug["kenya-nyeri-aa"] ?? match;

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <div className="grid overflow-hidden rounded-sm border border-line bg-paper lg:grid-cols-[0.9fr_1.1fr]">
      <div className="flex flex-col justify-between gap-10 bg-surface p-8 sm:p-12">
        <div>
          <p className="eyebrow text-ember">Coffee finder</p>
          <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] tracking-tight sm:text-5xl">
            Three questions to <span className="italic">your perfect bag.</span>
          </h2>
          <p className="mt-5 max-w-sm leading-relaxed text-muted">Tell us how you brew and what you love. We&apos;ll match you with a coffee from this season&apos;s menu.</p>
        </div>
        <ol className="flex gap-2" aria-label="Progress">
          {QUESTIONS.map((q, i) => (
            <li key={q.key} className="flex-1">
              <span className={`block h-1 rounded-full transition-colors duration-500 ${i < step ? "bg-ink" : i === step ? "bg-ember" : "bg-line"}`} />
              <span className="sr-only">{q.title} {i < step ? "answered" : i === step ? "current" : ""}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative min-h-[460px] p-8 sm:p-12" aria-live="polite">
        {!done ? (
          <fieldset key={step} className="animate-[fadeup_0.6s_var(--ease-out-soft)]">
            <legend className="font-display text-3xl">
              <span className="mr-3 text-base text-muted tabular-nums">{step + 1}/{QUESTIONS.length}</span>
              {QUESTIONS[step].title}
            </legend>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {QUESTIONS[step].options.map((o) => {
                const selected = answers[QUESTIONS[step].key] === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setAnswers((a) => ({ ...a, [QUESTIONS[step].key]: o.id }));
                      setTimeout(() => setStep((s) => s + 1), 220);
                    }}
                    className={`group flex min-h-24 flex-col items-start justify-between rounded-sm border p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-ink hover:shadow-lg ${selected ? "border-ink bg-ink text-cream" : "border-line bg-cream"}`}
                  >
                    <span className="font-medium">{o.label}</span>
                    <span className={`text-sm ${selected ? "text-cream/70" : "text-muted"}`}>{o.hint}</span>
                  </button>
                );
              })}
            </div>
            {step > 0 && (
              <button onClick={() => setStep((s) => s - 1)} className="mt-8 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                ← Back
              </button>
            )}
          </fieldset>
        ) : match ? (
          <div key="result" className="grid animate-[fadeup_0.7s_var(--ease-out-soft)] gap-8 sm:grid-cols-[200px_1fr]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-surface">
              <ProductImage product={{ ...match, category: match.category.slug }} sizes="200px" />
            </div>
            <div>
              <p className="eyebrow text-ember">Your match</p>
              <h3 className="mt-3 font-display text-3xl leading-tight">{match.name}</h3>
              <p className="mt-2 font-display text-lg italic text-muted">{match.tasting_notes}</p>
              {match.roast_level && <div className="mt-6 max-w-xs"><RoastMeter level={match.roast_level} /></div>}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button onClick={() => add(match!, 1)} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-ink/85">
                  <CheckIcon size={16} /> Add to cart · {money(match.price)}
                </button>
                <Link href={`/products/${match.slug}`} className="group inline-flex items-center gap-2 px-2 py-3.5 text-sm font-medium">
                  Details <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
              <button onClick={reset} className="mt-6 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">Start over</button>
            </div>
          </div>
        ) : (
          <p className="text-muted">The store API isn&apos;t reachable right now.</p>
        )}
      </div>
    </div>
  );
}
