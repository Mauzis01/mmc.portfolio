import type { NextConfig } from "next";

// Static export: the whole site is plain files on Vercel's CDN, no serverless cost.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // Dev only: lets a phone on the home Wi-Fi load the dev server's JS (otherwise 403 and the page never hydrates).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
};

export default nextConfig;
