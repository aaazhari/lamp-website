import type { NextConfig } from "next";

// The home page and LAMP Play are static pages in /public (home.html, play.html).
const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/lampplay", destination: "/play", permanent: false }];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "host", value: "play.lampevent.com" }], destination: "/play.html" },
        { source: "/", destination: "/home.html" },
        { source: "/play", destination: "/play.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
