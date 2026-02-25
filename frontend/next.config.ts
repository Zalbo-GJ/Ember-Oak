import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Parent folders contain other lockfiles; pin the workspace root to this app.
  outputFileTracingRoot: path.join(__dirname),
  images: {
    formats: ["image/avif", "image/webp"],
    // Allow admins to point product images at Unsplash URLs as well as local files.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
