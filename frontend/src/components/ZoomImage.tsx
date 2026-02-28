"use client";

import { useRef, useState } from "react";
import ProductImage from "./ProductImage";

type Props = React.ComponentProps<typeof ProductImage>;

/** Hover (mouse) to magnify the product photo around the cursor. */
export default function ZoomImage(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  return (
    <div
      ref={ref}
      className={`absolute inset-0 ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setZoom(true)}
      onPointerLeave={() => setZoom(false)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out-soft"
        style={{ transform: zoom ? "scale(1.9)" : "scale(1)", transformOrigin: origin }}
      >
        <ProductImage {...props} />
      </div>
      <span className={`pointer-events-none absolute bottom-4 left-4 rounded-full bg-paper/90 px-3 py-1.5 text-xs text-ink backdrop-blur transition-opacity duration-300 max-md:hidden ${zoom ? "opacity-0" : "opacity-100"}`}>
        Hover to zoom
      </span>
    </div>
  );
}
