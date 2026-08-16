import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // thumbnail proyek cuma dirender kecil (~232-360px) — kualitas rendah masih tajam di ukuran segitu
    qualities: [45, 75],
  },
};

export default nextConfig;
