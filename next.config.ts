import type { NextConfig } from "next";

// Static export: the whole site is plain files on Vercel's CDN, no serverless cost.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
