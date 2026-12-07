import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 85 = foto do hero (precisa de mais nitidez ao ocupar a tela toda)
    qualities: [75, 85],
    // sem 3840: a foto do hero passava de 240 KB; 2560 já é nítido numa tela 2× de notebook
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
};

export default nextConfig;
