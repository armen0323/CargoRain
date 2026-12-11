import type { NextConfig } from "next";
import packageJson from "./package.json";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Feedback ("Contact us") sends it as context.appVersion
  env: { NEXT_PUBLIC_APP_VERSION: packageJson.version },
  partialPrefetching: true,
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
