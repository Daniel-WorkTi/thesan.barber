"use client";

import { useEffect, useRef } from "react";
import type { Content } from "@/app/content";

// Abertura do site: tela branca com "Bem-vindo à THE SAN BARBER" e cristais verdes.
// - Quando a tela de carregamento sai, os cristais SOBEM de baixo (crescendo e girando) e as
//   letras "pulam" uma a uma (como os textos do The Sims).
// - Os cristais maiores estão "mais perto": usam a imagem já desfocada e sobem mais.
// - Ao rolar a página, os cristais continuam a subir (cada um na sua velocidade).
// - Tudo em CSS (leve). Com "menos movimento", aparece tudo parado.

// x/y em % da tela, s = altura em vmin, r = ângulo, d = profundidade (maior = mais perto, desfocado)
const GEMS = [
  { x: 4, y: 52, s: 30, r: -24, d: 1.7 },
  { x: 17, y: 16, s: 10, r: 16, d: 0.7 },
  { x: 12, y: 84, s: 15, r: 34, d: 1 },
  { x: 80, y: 12, s: 19, r: 22, d: 1.2 },
  { x: 73, y: 86, s: 11, r: -14, d: 0.75 },
  { x: 89, y: 44, s: 33, r: -32, d: 1.85 },
  { x: 94, y: 88, s: 13, r: 40, d: 0.9 },
];

export default function WelcomeHero({ welcome }: { welcome: Content["welcome"] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // começa quando a tela de carregamento sai (ou já, se ela não existe)
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      el.classList.add("is-in");
    };
    const onIntro = () => start();
    if (!document.querySelector(".preloader") || document.documentElement.classList.contains("intro-seen")) start();
    else window.addEventListener("intro:done", onIntro);
    const fallback = window.setTimeout(start, 9000);

    // ao rolar, os cristais continuam a subir (só enquanto a abertura está na tela)
    let raf = 0;
    let visible = true;
    const onScroll = () => {
      if (!visible || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = Math.min(1, Math.max(0, window.scrollY / el.offsetHeight));
        el.style.setProperty("--scroll", p.toFixed(4));
      });
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      el.classList.toggle("is-paused", !visible);
      if (visible) onScroll();
    });
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("intro:done", onIntro);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(fallback);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  let n = 0; // contador das letras (atraso em cascata)
  return (
    <section ref={ref} className="welcome-hero" aria-label={`${welcome.kicker} ${welcome.lines.join(" ")}`}>
      <div className="welcome-hero__gems" aria-hidden="true">
        {GEMS.map((g, i) => (
          <span
            key={i}
            className="welcome-hero__gem"
            style={
              {
                left: `${g.x}%`,
                top: `${g.y}%`,
                "--s": g.s,
                "--r": `${g.r}deg`,
                "--r0": `${g.r - 25 * Math.sign(g.r)}deg`,
                "--d": g.d,
                "--i": i,
              } as React.CSSProperties
            }
          >
            <span className="welcome-hero__gem-in">
              {/* eslint-disable-next-line @next/next/no-img-element -- imagem pequena e repetida, já otimizada */}
              <img src={g.d > 1.3 ? "/images/brand/crystal-blur.webp" : "/images/brand/crystal.webp"} alt="" width={254} height={480} />
            </span>
          </span>
        ))}
      </div>

      <h2 className="welcome-hero__text">
        <span className="sr-only">{`${welcome.kicker} ${welcome.lines.join(" ")}`}</span>
        <span className="welcome-hero__kicker" aria-hidden="true">
          {welcome.kicker}
        </span>
        {welcome.lines.map((line) => (
          <span key={line} className="welcome-hero__line" aria-hidden="true">
            {line.split(" ").map((word, w) => (
              <span key={w} className="welcome-hero__word">
                {Array.from(word).map((ch, c) => (
                  <span key={c} className="welcome-hero__letter" style={{ "--i": n++ } as React.CSSProperties}>
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </span>
        ))}
      </h2>
    </section>
  );
}
