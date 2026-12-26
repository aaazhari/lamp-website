import type { NextConfig } from "next";

// The home page and LAMP Play are static pages in /public (home.html, play.html).
const named = [{ type: "query" as const, key: "for" }];
const chosen = [{ type: "query" as const, key: "game" }];
const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/card/*": ["./lib/card/*"], "/open/*": ["./public/home.html", "./public/play.html"] },
  async redirects() {
    return [
      { source: "/lampplay", destination: "/play", permanent: false },
      { source: "/games/pacman", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // a personal link (?for=Company) gets its own WhatsApp title and picture; ?game=clear-to-land picks the game on it
        { source: "/", has: [{ type: "host", value: "play.lampevent.com" }, ...named], destination: "/open/play" },
        { source: "/", has: [{ type: "host", value: "play.lampevent.com" }, ...chosen], destination: "/open/play" },
        { source: "/", has: named, destination: "/open/home" },
        { source: "/play", has: named, destination: "/open/play" },
        { source: "/play", has: chosen, destination: "/open/play" },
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
