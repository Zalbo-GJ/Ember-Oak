/**
 * Generated product artwork, so the demo looks finished without stock photos.
 * Coffee gets a labelled bag; gear and merch get a simple line illustration.
 */
const PALETTES = [
  ["#e9d8c4", "#8a4b2a", "#2b1d14"],
  ["#dfe3d3", "#4f6b4a", "#1f2a1d"],
  ["#f0d9cf", "#c8553d", "#3a1a12"],
  ["#dcd6e6", "#5b4a7a", "#221a30"],
  ["#e6dfc8", "#a07a2c", "#2e2410"],
  ["#d4e0e2", "#3d6f7a", "#142a2e"],
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function Gear({ slug, ink }: { slug: string; ink: string }) {
  const common = { fill: "none", stroke: ink, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (slug.includes("dripper"))
    return (
      <g {...common}>
        <path d="M120 140h160l-50 90h-60z" />
        <path d="M100 140h200" />
        <path d="M150 260h100" />
        <path d="M170 230v30M230 230v30" />
      </g>
    );
  if (slug.includes("kettle"))
    return (
      <g {...common}>
        <path d="M140 270h140v-90a70 50 0 0 0-140 0z" />
        <path d="M140 210c-40 0-50-40-80-70" />
        <path d="M180 130h60" />
        <path d="M280 170c40 0 40 70 0 70" />
      </g>
    );
  if (slug.includes("grinder"))
    return (
      <g {...common}>
        <rect x="160" y="150" width="80" height="120" rx="10" />
        <path d="M200 150v-40h80" />
        <circle cx="290" cy="110" r="12" />
        <path d="M160 200h80" />
      </g>
    );
  if (slug.includes("scale"))
    return (
      <g {...common}>
        <rect x="100" y="190" width="200" height="70" rx="14" />
        <rect x="160" y="210" width="80" height="26" rx="4" />
        <path d="M120 180h160" />
      </g>
    );
  if (slug.includes("mug"))
    return (
      <g {...common}>
        <path d="M130 140h120v110a20 20 0 0 1-20 20h-80a20 20 0 0 1-20-20z" />
        <path d="M250 170h20a30 30 0 0 1 0 60h-20" />
        <path d="M165 110c0-15 15-15 15-30M205 110c0-15 15-15 15-30" />
      </g>
    );
  return (
    <g {...common}>
      <path d="M120 150h160l-15 130h-130z" />
      <path d="M165 150v-25a35 35 0 0 1 70 0v25" />
    </g>
  );
}
