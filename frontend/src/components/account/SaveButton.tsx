import { CheckIcon } from "@/components/Icons";

export type SaveState = "idle" | "saving" | "saved";

export default function SaveButton({ state, children = "Save changes" }: { state: SaveState; children?: React.ReactNode }) {
  return (
    <button
      disabled={state === "saving"}
      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-7 text-sm font-medium text-cream transition-colors hover:bg-ink/85 disabled:opacity-50"
    >
      {state === "saved" && <CheckIcon size={16} />}
      {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : children}
    </button>
  );
}
