import type { NextConfig } from "next";

/**
 * GitHub Pages serves project sites under `/ganjineh/`. The value is inlined
 * into client code (icon mask URLs, header active links) via `env` below.
 * Set NEXT_PUBLIC_BASE_PATH to another path (or an empty string for a root
 * domain) to deploy elsewhere.
 */
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH ??
  (process.env.NODE_ENV === "production" ? "/ganjineh" : "");

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
