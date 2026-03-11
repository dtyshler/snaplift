import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow larger images for exercise photos
  images: {
    unoptimized: true,
  },
  // Ensure server-side only for API key
  serverExternalPackages: ['@anthropic-ai/sdk'],
};

export default nextConfig;
