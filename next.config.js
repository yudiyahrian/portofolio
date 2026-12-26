// Dimeboard runs on Cloudflare and has its own repository: https://github.com/yudiyahrian/dimeboard
// This site shows it at /dimeboard, so visitors can pay there with the coins that they win in the arcade.
const DIMEBOARD = process.env.DIMEBOARD_URL ?? "https://dimeboard.yudiya.my.id";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    qualities: [60, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  async rewrites() {
    return [
      // The demos are finished web apps in public/demos. This opens name/index.html at /demos/name.
      { source: "/demos/:name", destination: "/demos/:name/index.html" },
      { source: "/dimeboard/:path*", destination: `${DIMEBOARD}/dimeboard/:path*` },
    ];
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

module.exports = nextConfig;
