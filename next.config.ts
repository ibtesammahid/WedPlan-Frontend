import type { NextConfig } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const nextConfig: NextConfig = {
  /**
   * Auth runs on the frontend origin and is proxied to the Express API.
   * This keeps the OAuth state and session cookies first-party, which fixes
   * sign-in in browsers that block third-party cookies.
   */
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${API_URL}/api/auth/:path*`,
      },
      {
        source: "/api/uploads/:path*",
        destination: `${API_URL}/api/uploads/:path*`,
      },
    ];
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
