import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* cacheComponents off: route-level `revalidate` exports are used to
     control how long Ganjoor content stays cached. */
  cacheComponents: false,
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
