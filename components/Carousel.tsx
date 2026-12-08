"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";

// Carrossel da galeria "Nosso trabalho". Usa a rolagem nativa (arrastar com o dedo,
// "encaixa" em cada card) e avança sozinho devagar; para quando a pessoa toca/passa o
// rato, quando sai da tela ou com "reduzir movimento". As fotos só baixam perto da tela.
const AUTO_MS = 3500;

export default function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = Children.count(children);

  // foto em destaque (para os pontinhos) = a mais perto da borda esquerda
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const first = track.children[0] as HTMLElement | undefined;
        if (!first) return;
        const step = first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0");
        setActive(Math.min(count - 1, Math.round(track.scrollLeft / step)));
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [count]);

  // avanço automático
  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    let paused = false;
    let resumeTimer = 0;
    const pause = () => {
      paused = true;
      window.clearTimeout(resumeTimer);
    };
    const resume = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => (paused = false), 4000);
    };
    const tick = window.setInterval(() => {
      if (!visible || paused || document.hidden) return;
      const max = track.scrollWidth - track.clientWidth;
      const first = track.children[0] as HTMLElement | undefined;
      if (!first) return;
      const step = first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0");
      track.scrollTo({ left: track.scrollLeft + step > max + 2 ? 0 : track.scrollLeft + step, behavior: "smooth" });
    }, AUTO_MS);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 });
    io.observe(track);
    track.addEventListener("pointerdown", pause);
    track.addEventListener("pointerup", resume);
    track.addEventListener("pointerenter", pause);
    track.addEventListener("pointerleave", resume);
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", resume, { passive: true });
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(resumeTimer);
      io.disconnect();
      track.removeEventListener("pointerdown", pause);
      track.removeEventListener("pointerup", resume);
      track.removeEventListener("pointerenter", pause);
      track.removeEventListener("pointerleave", resume);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("touchend", resume);
    };
  }, []);

  const go = (i: number) => {
    const track = trackRef.current;
    const el = track?.children[i] as HTMLElement | undefined;
    if (track && el) track.scrollTo({ left: el.offsetLeft - track.offsetLeft, behavior: "smooth" });
  };

  return (
    <div className="carousel" role="region" aria-roledescription="carrossel" aria-label={label}>
      <div className="carousel__track" ref={trackRef} tabIndex={0}>
        {children}
      </div>
      <div className="carousel__dots" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <button type="button" tabIndex={-1} key={i} className={i === active ? "is-active" : undefined} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}
