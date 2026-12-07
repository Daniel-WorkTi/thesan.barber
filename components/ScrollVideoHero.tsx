"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Content } from "@/app/content";

// O "vídeo" do topo é uma sequência de 100 imagens WebP desenhadas num <canvas>
// (técnica das páginas de produto da Apple): desenhar uma imagem pronta é muito mais leve
// do que pedir para o navegador pular de um ponto a outro de um vídeo a cada quadro de scroll.
// - PC: 1280 px de largura, vídeo inteiro (public/hero-frames/desktop)
// - Celular: recorte central 540×720 em pé (public/hero-frames/mobile)
const FRAMES = 100;
const framePath = (set: "desktop" | "mobile", i: number) =>
  `/hero-frames/${set}/${String(i + 1).padStart(3, "0")}.webp`;

// Linha do tempo do scroll (0 a 1):
// 0 → VIDEO_END: sequência; FADE_START → VIDEO_END: fade para branco;
// WELCOME_START → 1: "Bem-vindo à The San Barber" + cristais subindo.
const VIDEO_END = 0.8;
const FADE_START = 0.66;
const GEMS_START = 0.7;
const WELCOME_START = 0.8;

// Cristais espalhados (3 à esquerda, 4 à direita). x/y em % da tela, s = altura em vmin,
// r = ângulo, d = profundidade: os maiores estão "mais perto" — usam a imagem já desfocada
// (sem filtro ao vivo, que pesa na placa de vídeo), sobem mais rápido e crescem mais.
const GEMS = [
  { x: 4, y: 52, s: 30, r: -24, d: 1.7 },
  { x: 17, y: 16, s: 10, r: 16, d: 0.7 },
  { x: 12, y: 84, s: 15, r: 34, d: 1 },
  { x: 80, y: 12, s: 19, r: 22, d: 1.2 },
  { x: 73, y: 86, s: 11, r: -14, d: 0.75 },
  { x: 89, y: 44, s: 33, r: -32, d: 1.85 },
  { x: 94, y: 88, s: 13, r: 40, d: 0.9 },
];

// Janela de cada texto lateral, em fração do scroll (0 a 1). Os textos se revezam
// entre esquerda e direita e somem antes do fade para branco.
const STORY_FIRST = 0.03;
const STORY_LAST = 0.64;
const STORY_FADE = 0.05;

// Progresso do carregamento, lido pela tela de abertura (Preloader)
declare global {
  interface Window {
    __heroProgress?: number;
  }
}
const report = (p: number) => {
  window.__heroProgress = p;
  window.dispatchEvent(new CustomEvent("hero:progress", { detail: p }));
};

export default function ScrollVideoHero({ story, welcome }: { story: Content["story"]; welcome: Content["welcome"] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const whiteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const white = whiteRef.current;
    if (!section || !canvas || !white) return;
    const c = canvas.getContext("2d", { alpha: false });
    if (!c) return;

    gsap.registerPlugin(ScrollTrigger);

    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
    const set = portrait ? "mobile" : "desktop";
    const images: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    let cancelled = false;
    let current = 0; // quadro pedido pelo scroll
    let drawn = -1; // quadro desenhado no canvas
    let dirty = true;

    // ---------- Carregamento: 1º quadro antes, depois o resto em paralelo (6 por vez) ----------
    let loaded = 0;
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = framePath(set, i);
        const done = () => {
          if (cancelled) return resolve();
          images[i] = img;
          loaded++;
          report(loaded / FRAMES);
          dirty = true;
          resolve();
        };
        img
          .decode()
          .then(done)
          .catch(() => {
            // imagem com erro: conta como carregada para não travar a abertura
            loaded++;
            report(loaded / FRAMES);
            resolve();
          });
      });

    report(0);
    load(0).then(() => {
      let next = 1;
      const worker = async () => {
        while (!cancelled && next < FRAMES) await load(next++);
      };
      for (let k = 0; k < 6; k++) worker();
    });

    // ---------- Desenho ----------
    // Usa o quadro carregado mais próximo do pedido (caso o scroll chegue antes do arquivo)
    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (images[i - d]) return i - d;
        if (images[i + d]) return i + d;
      }
      return -1;
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, portrait ? 2 : 1.5);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      dirty = true;
    };

    const draw = () => {
      const idx = nearest(current);
      if (idx < 0 || (!dirty && idx === drawn)) return;
      const img = images[idx]!;
      const W = canvas.width;
      const H = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      // PC: "contain" ancorado embaixo (a camiseta encosta na borda). Celular: "cover".
      const scale = portrait ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (W - dw) / 2;
      const dy = H - dh;
      c.fillStyle = "#fff";
      c.fillRect(0, 0, W, H);
      c.drawImage(img, dx, dy, dw, dh);

      // No PC: esfuma as laterais e o topo para o branco (antes era uma máscara CSS,
      // que custava recalcular a cada quadro). O fundo do vídeo já é branco.
      if (!portrait) {
        const fx = dw * 0.03;
        const left = c.createLinearGradient(dx, 0, dx + fx, 0);
        left.addColorStop(0, "#fff");
        left.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = left;
        c.fillRect(dx, 0, fx, H);
        const right = c.createLinearGradient(dx + dw, 0, dx + dw - fx, 0);
        right.addColorStop(0, "#fff");
        right.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = right;
        c.fillRect(dx + dw - fx, 0, fx, H);
        const fy = dh * 0.025;
        const top = c.createLinearGradient(0, dy, 0, dy + fy);
        top.addColorStop(0, "#fff");
        top.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = top;
        c.fillRect(0, dy, W, fy);
      }
      drawn = idx;
      dirty = false;
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    gsap.ticker.add(draw);

    const ctx = gsap.context(() => {
      const state = { f: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.35, // acompanha o dedo de perto, com só um pouco de suavização
        },
      });

      tl.to(
        state,
        {
          f: FRAMES - 1,
          duration: VIDEO_END,
          onUpdate: () => {
            const f = Math.round(state.f);
            if (f !== current) {
              current = f;
              dirty = true;
            }
          },
        },
        0,
      )
        .fromTo(white, { opacity: 0 }, { opacity: 1, duration: VIDEO_END - FADE_START }, FADE_START)
        .set(tl, {}, 1); // garante que a linha do tempo vai até 1

      // Cristais: surgem de baixo, sobem e crescem como se viessem na direção de quem rola a página
      gsap.utils.toArray<HTMLElement>(".scroll-hero__gem", section).forEach((el, i) => {
        const g = GEMS[i];
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, GEMS_START + i * 0.012).fromTo(
          el,
          { y: `${55 * g.d}vh`, scale: 0.55, rotation: g.r - 25 * Math.sign(g.r) },
          { y: `${-14 * g.d}vh`, scale: 1 + 0.12 * g.d, rotation: g.r, duration: 1 - GEMS_START, ease: "power1.out" },
          GEMS_START,
        );
      });

      // Boas-vindas: a primeira linha sobe; depois as letras "pulam" uma a uma
      // (escala com elástico, leve giro), como os textos da interface do The Sims
      const kicker = section.querySelector(".scroll-hero__welcome-kicker");
      const letters = gsap.utils.toArray<HTMLElement>(".scroll-hero__letter", section);
      tl.fromTo(kicker, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: "power2.out" }, WELCOME_START).fromTo(
        letters,
        { autoAlpha: 0, scale: 0, y: 60, rotation: (i) => (i % 2 ? 14 : -14) },
        { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.06, ease: "back.out(3)", stagger: 0.008 },
        WELCOME_START + 0.03,
      );

      // Textos laterais: sobem aparecendo, ficam um tempo, sobem sumindo (só opacidade + posição)
      const items = gsap.utils.toArray<HTMLElement>(".scroll-hero__story", section);
      const slot = (STORY_LAST - STORY_FIRST) / items.length;
      items.forEach((el, i) => {
        const start = STORY_FIRST + i * slot;
        const end = start + slot - 0.02; // pequena pausa vazia entre um texto e o próximo
        tl.fromTo(el, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: STORY_FADE, ease: "power2.out" }, start).to(
          el,
          { autoAlpha: 0, y: -36, duration: STORY_FADE, ease: "power2.in" },
          end - STORY_FADE,
        );
      });
    }, section);

    return () => {
      cancelled = true;
      ro.disconnect();
      gsap.ticker.remove(draw);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="scroll-hero">
      <div className="scroll-hero__sticky">
        <canvas ref={canvasRef} className="scroll-hero__video" aria-hidden />

        {story.map((s, i) => (
          <div key={s.num} className={`scroll-hero__story scroll-hero__story--${i % 2 === 0 ? "left" : "right"}`}>
            <p className="scroll-hero__label">
              <span>{s.num}</span>
              {s.label}
            </p>
            <p className="scroll-hero__title">
              {s.title} <em>{s.italic}</em>
            </p>
            <p className="scroll-hero__copy">{s.copy}</p>
          </div>
        ))}

        <div ref={whiteRef} className="scroll-hero__white" />

        {/* Fim da sequência: cristais espalhados + "Bem-vindo à The San Barber" */}
        <div className="scroll-hero__gems" aria-hidden>
          {GEMS.map((g, i) => (
            <span
              key={i}
              className="scroll-hero__gem"
              style={{ left: `${g.x}%`, top: `${g.y}%`, "--gem-s": g.s } as React.CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.d > 1.3 ? "/images/brand/crystal-blur.webp" : "/images/brand/crystal.webp"} alt="" />
            </span>
          ))}
        </div>

        <p className="scroll-hero__welcome">
          <span className="sr-only">{`${welcome.kicker} ${welcome.lines.join(" ")}`}</span>
          <span className="scroll-hero__welcome-kicker" aria-hidden>
            {welcome.kicker}
          </span>
          {welcome.lines.map((line) => (
            <span key={line} className="scroll-hero__welcome-line" aria-hidden>
              {line.split(" ").map((word, w) => (
                <span key={w} className="scroll-hero__word">
                  {Array.from(word).map((ch, c) => (
                    <span key={c} className="scroll-hero__letter">
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
