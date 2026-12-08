import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Cache dos arquivos estáticos servidos direto da pasta public:
  // - quadros da animação: pasta versionada (v1, v2...) => podem ficar 1 ano em cache
  // - demais imagens (mesmo nome pode mudar de conteúdo): 1 dia + revalidação em segundo plano
  async headers() {
    return [
      { source: "/hero-frames/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
  images: {
    // 85 = foto do hero (precisa de mais nitidez ao ocupar a tela toda)
    qualities: [75, 85],
    // sem 3840: a foto do hero passava de 240 KB; 2560 já é nítido numa tela 2× de notebook
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
};

export default nextConfig;
