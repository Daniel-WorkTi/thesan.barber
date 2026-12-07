import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 85 = foto do hero (precisa de mais nitidez ao ocupar a tela toda)
    qualities: [75, 85],
  },
};

export default nextConfig;
