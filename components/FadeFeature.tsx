import Image from "next/image";
import { site, type Content } from "@/app/content";

// Secção "FADE.": cartão branco com contorno fino, um "recorte" em cima com o cristal verde
// (o mesmo cristal girando do resto do site) a flutuar sobre a cabeça do avatar, o título gigante à esquerda e os 3 pontos do corte à
// direita. No celular: cristal no topo, "FADE." grande com a cabeça passando à frente das
// letras e os 3 pontos lado a lado embaixo.
// Só HTML + CSS (sem JavaScript).

function Gem({ className }: { className: string }) {
  return (
    <span className={`fade__gem ${className}`} aria-hidden="true">
      {/* o mesmo cristal girando dos divisores e do rodapé (folha de quadros pré-renderizada) */}
      <span className="crystal fade__crystal">
        <span className="crystal__glow" />
        <span className="crystal__float">
          <span className="crystal__sprite">
            <span className="crystal__row">
              {/* eslint-disable-next-line @next/next/no-img-element -- folha de quadros, já otimizada */}
              <img src="/images/brand/crystal-spin.webp" alt="" width={4032} height={560} loading="lazy" decoding="async" />
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}

// Usado duas vezes: "FADE." e "PRÓTESE." (variant "long" = título mais comprido, letras menores)
export default function FadeFeature({
  fade,
  id,
  variant,
}: {
  fade: Content["fade"] & { copy?: string; cta?: string };
  id: string;
  variant?: "long";
}) {
  return (
    <section className={`fade-sec${variant ? ` fade-sec--${variant}` : ""}`} aria-labelledby={`${id}-title`}>
      <div className="fade">
        <span className="fade__notch" aria-hidden="true" />
        <Gem className="fade__gem--notch" />

        <p className="fade__kicker">{fade.kicker}</p>
        <p className="fade__brand">{fade.brand}</p>

        <div className="fade__left">
          <h2 id={`${id}-title`} className="fade__title">
            {fade.title}
            <span className="sr-only">.</span>
            <span className="fade__dot" aria-hidden="true" />
          </h2>
          <p className="fade__tagline">{fade.tagline}</p>
          {fade.copy && <p className="fade__copy">{fade.copy}</p>}
          {fade.cta && (
            <a href={site.bookingUrl} className="fade__cta" target="_blank" rel="noreferrer">
              {fade.cta} <span aria-hidden="true">→</span>
            </a>
          )}
        </div>

        <ol className="fade__list">
          {fade.points.map((p, i) => (
            <li key={p}>
              <span className="fade__num">{String(i + 1).padStart(2, "0")}.</span> {p}
            </li>
          ))}
        </ol>

        {/* PC: camiseta preta. Celular: foto em pé com camiseta branca, que some no branco */}
        <div className="fade__media fade__media--desktop">
          <Image src={fade.image} alt={fade.imageAlt} fill sizes="46vw" className="fade__image" />
        </div>
        <div className="fade__media fade__media--mobile">
          <Image src={fade.imageMobile} alt={fade.imageAlt} fill sizes="100vw" className="fade__image" />
        </div>
      </div>
    </section>
  );
}
