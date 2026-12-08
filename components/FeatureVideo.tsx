"use client";

import { useEffect, useRef } from "react";

// Vídeo do rapaz com o cristal: só o vídeo, tocando sozinho (sem som, em repetição),
// centrado numa secção branca. Celular (tela em pé): versão 3:4. PC: versão 16:9.
// Só baixa quando está perto de aparecer, pausa fora da tela e, com "menos movimento",
// fica só a imagem parada.
const SRC = {
  mobile: { video: "/videos/hero-mobile.mp4", poster: "/videos/hero-mobile.webp" },
  desktop: { video: "/videos/hero-desktop.mp4", poster: "/videos/hero-desktop.webp" },
};
const PORTRAIT = "(max-aspect-ratio: 1/1)";

export default function FeatureVideo({ label }: { label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const set = window.matchMedia(PORTRAIT).matches ? "mobile" : "desktop";
    v.poster = SRC[set].poster;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let loaded = false;
    let visible = false;
    const tryPlay = () => {
      if (!visible || document.visibilityState !== "visible") return;
      if (!loaded) {
        loaded = true;
        v.src = SRC[set].video;
      }
      v.play().catch(() => {});
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) tryPlay();
        else v.pause();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(v);
    const onVis = () => (document.visibilityState === "visible" ? tryPlay() : v.pause());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <section className="feature-video" aria-label={label}>
      <video ref={ref} className="feature-video__video" muted loop playsInline preload="none" aria-hidden="true" />
    </section>
  );
}
