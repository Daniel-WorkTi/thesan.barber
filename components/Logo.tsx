import Image from "next/image";
import { site } from "@/app/content";

// As duas versões ficam sobrepostas; o CSS mostra a branca em áreas escuras
// (header em cima da foto) e a preta em áreas claras (header rolado, rodapé).
export default function Logo({ priority = false }: { priority?: boolean }) {
  return (
    <span className="brand-logo">
      <Image
        src="/images/brand/logo-white.webp"
        alt=""
        aria-hidden
        width={320}
        height={188}
        priority={priority}
        className="brand-logo__light"
      />
      <Image
        src="/images/brand/logo-black.webp"
        alt={site.logoAlt}
        width={320}
        height={204}
        priority={priority}
        className="brand-logo__dark"
      />
    </span>
  );
}
