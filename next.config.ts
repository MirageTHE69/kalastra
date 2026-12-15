import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The cloud name is public (it is in every image URL), so it is inlined for browser code too.
  env: {
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "weplzhkw",
  },
};

export default nextConfig;
