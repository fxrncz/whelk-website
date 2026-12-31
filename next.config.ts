import type { NextConfig } from "next";
import { readInstallers } from "./lib/installers";

const nextConfig: NextConfig = {
  // Filled in while building. In development, restart after replacing an installer.
  env: { INSTALLERS: JSON.stringify(readInstallers()) },
  cacheComponents: true,
  partialPrefetching: true,
  // To the page for the visitor's own system.
  redirects: async () => [
    { source: "/download", has: [{ type: "header", key: "user-agent", value: ".*Windows.*" }], destination: "/download/windows", permanent: false },
    { source: "/download", destination: "/download/mac", permanent: false },
  ],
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
