import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: "/login",
        destination: "/auth/login",
        permanent: false,
      },
      {
        source: "/signup",
        destination: "/auth/signup",
        permanent: false,
      },
      {
        source: "/pujaris",
        destination: "/search",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
