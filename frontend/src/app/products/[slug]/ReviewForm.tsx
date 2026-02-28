"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StarIcon } from "@/components/Icons";
import { useAuth } from "@/lib/auth";

export default function ReviewForm({ slug }: { slug: string }) {
  const { user, authApi } = useAuth();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");

  if (!user) {
    return (
      <div className="h-fit rounded-2xl border border-line p-6 text-sm text-muted">
        <Link href={`/login?next=/products/${slug}`} className="text-ink underline">Sign in</Link> to leave a review.
      </div>
    );
  }

  return (
    <form
      className="h-fit space-y-4 rounded-2xl border border-line p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("saving");
        setError("");
        try {
          await authApi(`/products/${slug}/reviews/`, { method: "POST", body: JSON.stringify({ rating, comment }) });
          setStatus("done");
          router.refresh();
        } catch (err) {
          setError((err as Error).message);
          setStatus("idle");
        }
      }}
    >
      <h3 className="font-display text-lg">Write a review</h3>
      <div className="-ml-1.5 flex" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}
            className={`grid size-11 place-items-center rounded-full transition-colors hover:bg-surface ${n <= rating ? "text-ember" : "text-star-empty"}`}>
            <StarIcon size={24} filled={n <= rating} />
          </button>
        ))}
      </div>
      <label htmlFor="review-comment" className="block text-sm font-medium">Your notes <span className="font-normal text-muted">(optional)</span></label>
      <textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="How did you brew it?"
        className="w-full rounded-xl border border-line bg-white/60 px-4 py-2.5 text-sm transition-colors" />
      {error && <p role="alert" className="text-sm text-ember">{error}</p>}
      <button disabled={status === "saving"} className="w-full rounded-full bg-ink py-2.5 text-sm font-medium text-cream disabled:opacity-50">
        {status === "done" ? "Thanks, review saved" : status === "saving" ? "Saving…" : "Submit review"}
      </button>
    </form>
  );
}
