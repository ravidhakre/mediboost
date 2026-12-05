import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["node:sqlite"],
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    localPatterns: [
      {
        pathname: "/images/**",
      },
      {
        pathname: "/uploads/**",
      },
      {
        pathname: "/api/uploads/**",
      },
    ],
  },
};

export default nextConfig;
