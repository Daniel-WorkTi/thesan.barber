"use client";

import { useEffect, useRef } from "react";

// Vídeo do topo: toca sozinho, sem som, em repetição, no centro da tela (fundo branco).
// - Celular (tela em pé): versão recortada 3:4. PC: versão 16:9.
// - O pôster (1º quadro) aparece na hora; o vídeo entra por cima quando começa a tocar.
// - Pausa quando sai da tela (poupa bateria) e não toca se a pessoa pediu "menos movimento".
// - Avisa a tela de abertura (Preloader) quando já dá para tocar.
const SRC = {
  mobile: { video: "/videos/hero-mobile.mp4", poster: "/videos/hero-mobile.webp" },
  desktop: { video: "/videos/hero-desktop.mp4", poster: "/videos/hero-desktop.webp" },
};
const GEMS = [1, 2, 3, 4, 5, 6];
const PORTRAIT ="(max-aspect-ratio: 1/1)";

declare global {
  interface Window {
    __heroProgress?: number;
  }
}

function report(p: number) {
  window.__heroProgress = p;
  window.dispatchEvent(new CustomEvent("hero:progress", { detail: p }));
}

export default function HeroVideo({ label }: { label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const set = window.matchMedia(PORTRAIT).matches ? "mobile" : "desktop";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      report(1);
      return;
    }
    const ready = () => {
      v.classList.add("is-ready");
      report(1);
    };
    v.addEventListener("canplay", ready, { once: true });
    v.addEventListener("error", () => report(1), { once: true });
    v.src = SRC[set].video;
    v.load();

    let visible = true;
    const tryPlay = () => {
      if (visible && document.visibilityState === "visible") v.play().catch(() => {});
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) tryPlay();
      else v.pause();
    });
    io.observe(v);
    const onVis = () => (document.visibilityState === "visible" ? tryPlay() : v.pause());
    document.addEventListener("visibilitychange", onVis);
    tryPlay();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <section className="hero-video" aria-label={label}>
      <div className="hero-video__stage">
        <picture className="hero-video__poster">
          <source media={PORTRAIT} srcSet={SRC.mobile.poster} />
          <img src={SRC.desktop.poster} alt="" fetchPriority="high" />
        </picture>
        <video ref={ref} className="hero-video__video" muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
      </div>

      {/* Boas-vindas em preto, grande, nas laterais brancas do vídeo (no celular, logo abaixo) */}
      <p className="hero-video__welcome">
        <span className="hero-video__side hero-video__side--left">Welcome</span>{" "}
        <span className="hero-video__side hero-video__side--right">
          <span>The San</span> <span>Barber</span>
        </span>
      </p>

      {/* diamantes verdes flutuando dos dois lados */}
      <div className="hero-video__gems" aria-hidden="true">
        {GEMS.map((n) => (
          // eslint-disable-next-line @next/next/no-img-element -- imagem pequena e repetida, já otimizada
          <img key={n} src="/images/brand/crystal.webp" alt="" width={254} height={480} className={`hero-video__gem hero-video__gem--${n}`} />
        ))}
      </div>
    </section>
  );
}
