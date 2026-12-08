import Image from "next/image";
import type { Content } from "@/app/content";

// Secção "FADE.": cartão branco com contorno fino, um "recorte" em cima com o cristal verde
// a flutuar sobre a cabeça do avatar, o título gigante à esquerda e os 3 pontos do corte à
// direita. No celular fica tudo empilhado e o cristal vai para cima da cabeça.
// Só HTML + CSS (sem JavaScript).

function Gem({ className }: { className: string }) {
  return (
    <span className={`fade__gem ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem pequena, já otimizada */}
      <img src="/images/brand/crystal.webp" alt="" width={254} height={480} loading="lazy" />
      <span className="fade__ring" />
      <span className="fade__ring fade__ring--2" />
    </span>
  );
}

export default function FadeFeature({ fade }: { fade: Content["fade"] }) {
  return (
    <section className="fade-sec" aria-labelledby="fade-title">
      <div className="fade">
        <span className="fade__notch" aria-hidden="true" />
        <Gem className="fade__gem--notch" />

        <p className="fade__kicker">{fade.kicker}</p>
        <p className="fade__brand">{fade.brand}</p>

        <div className="fade__left">
          <h2 id="fade-title" className="fade__title">
            {fade.title}
            <span className="sr-only">.</span>
            <span className="fade__dot" aria-hidden="true" />
          </h2>
          <p className="fade__tagline">{fade.tagline}</p>
        </div>

        <ol className="fade__list">
          {fade.points.map((p, i) => (
            <li key={p}>
              <span className="fade__num">{String(i + 1).padStart(2, "0")}.</span> {p}
            </li>
          ))}
        </ol>

        <div className="fade__media">
          <Gem className="fade__gem--head" />
          <Image
            src="/images/fade/avatar.webp"
            alt={fade.imageAlt}
            fill
            sizes="(max-width: 1023px) 92vw, 46vw"
            className="fade__image"
          />
        </div>
      </div>
    </section>
  );
}
