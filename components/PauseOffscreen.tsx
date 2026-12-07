"use client";

import { useEffect } from "react";

// Pausa as animações em loop quando a área sai da tela (classe "is-paused" no CSS).
// Assim o celular não gasta bateria/placa de vídeo com coisas que ninguém está vendo.
const TARGETS = [".ticker", ".crystal-divider", ".footer__mark", ".scroll-hero__gems"];

export default function PauseOffscreen() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(TARGETS.join(","));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-paused", !e.isIntersecting)),
      { rootMargin: "100px 0px" },
    );
    els.forEach((el) => {
      el.classList.add("is-paused");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return null;
}
