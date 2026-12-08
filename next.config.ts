import type { NextConfig } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const nextConfig: NextConfig = {
  /**
   * Proxy auth and uploaded images through this app's own origin.
   *
   * Better Auth stores a short-lived state cookie during Google sign-in and a
   * session cookie afterwards. When the browser talks to the API on a different
   * domain those cookies are third-party, and privacy settings (or Safari) can
   * drop them, which surfaces as "state_mismatch". Proxying keeps every auth
   * request first-party. The Express API still lives on its own domain; only
   * these paths are forwarded.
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
