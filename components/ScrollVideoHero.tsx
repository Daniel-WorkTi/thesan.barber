"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Content } from "@/app/content";

// Vídeo já tratado a partir de gemini_generated_video_d2b088af.mp4 (1280×720):
// limpeza de compressão, ampliado para 1920×1080 com nitidez, fundo cinza → branco puro,
// todo quadro é keyframe (avançar/voltar com o scroll é instantâneo). Cortado em 8,5s.
const SRC = "/videos/hero-scroll.mp4";
const POSTER = "/videos/hero-scroll-poster.webp";

// Para antes da explosão do cristal (~9s). O arquivo tem 8,5s, então o máximo aqui é 8.5.
const END_TIME = 8.3;
// Linha do tempo do scroll (0 a 1):
// 0 → VIDEO_END: vídeo; FADE_START → VIDEO_END: fade para branco;
// WELCOME_START → 1: "Bem-vindo à The San Barber" + cristais subindo.
const VIDEO_END = 0.8;
const FADE_START = 0.66;
const GEMS_START = 0.7;
const WELCOME_START = 0.8;

// Cristais espalhados (3 à esquerda, 4 à direita). x/y em % da tela, s = altura em vmin,
// r = ângulo, d = profundidade: os maiores estão "mais perto" — desfocados, sobem mais rápido e crescem mais.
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
const STORY_FADE = 0.05; // duração da entrada e da saída com desfoque
const BLUR = 14; // desfoque máximo, em px

export default function ScrollVideoHero({ story, welcome }: { story: Content["story"]; welcome: Content["welcome"] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const whiteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    const white = whiteRef.current;
    if (!section || !video || !white) return;

    gsap.registerPlugin(ScrollTrigger);

    let target = 0;
    let objectUrl: string | null = null;
    const abort = new AbortController();

    // Baixa o vídeo inteiro para a memória antes de usar: buscar quadros num arquivo local
    // não depende da rede, então não pisca nem trava. Até lá, o poster (1º quadro) fica visível.
    fetch(SRC, { signal: abort.signal })
      .then((r) => r.blob())
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        video.src = objectUrl;
      })
      .catch(() => {
        // Se o fetch falhar, usa o arquivo direto (funciona igual, só depende mais da rede)
        if (!abort.signal.aborted) video.src = SRC;
      });

    // Só pede um novo quadro quando o anterior terminou de carregar, para não acumular buscas
    const sync = () => {
      if (video.readyState < 1 || video.seeking) return;
      if (Math.abs(video.currentTime - target) > 0.01) video.currentTime = target;
    };
    gsap.ticker.add(sync);

    const ctx = gsap.context(() => {
      const state = { t: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6, // suaviza o movimento do scroll (em segundos)
        },
      });

      tl.to(state, { t: END_TIME, duration: VIDEO_END, onUpdate: () => void (target = state.t) }, 0)
        .fromTo(white, { opacity: 0 }, { opacity: 1, duration: VIDEO_END - FADE_START }, FADE_START)
        .set(tl, {}, 1); // garante que a linha do tempo vai até 1

      // Cristais: surgem de baixo, sobem e crescem como se viessem na direção de quem rola a página
      gsap.utils.toArray<HTMLElement>(".scroll-hero__gem", section).forEach((el, i) => {
        const g = GEMS[i];
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, GEMS_START + i * 0.012).fromTo(
          el,
          { yPercent: 0, y: `${55 * g.d}vh`, scale: 0.55, rotation: g.r - 25 * Math.sign(g.r) },
          { y: `${-14 * g.d}vh`, scale: 1 + 0.12 * g.d, rotation: g.r, duration: 1 - GEMS_START, ease: "power1.out" },
          GEMS_START,
        );
      });

      // Boas-vindas: a primeira linha entra com desfoque; depois as letras "pulam" uma a uma
      // (escala com elástico, leve giro), como os textos da interface do The Sims
      const kicker = section.querySelector(".scroll-hero__welcome-kicker");
      const letters = gsap.utils.toArray<HTMLElement>(".scroll-hero__letter", section);
      tl.fromTo(
        kicker,
        { autoAlpha: 0, y: 24, filter: "blur(10px)" },
        { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.05, ease: "power2.out" },
        WELCOME_START,
      ).fromTo(
        letters,
        { autoAlpha: 0, scale: 0, y: 60, rotation: (i) => (i % 2 ? 14 : -14) },
        { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.06, ease: "back.out(3)", stagger: 0.008 },
        WELCOME_START + 0.03,
      );

      // Textos: entram desfocados → nítidos, ficam um tempo, saem nítidos → desfocados
      const items = gsap.utils.toArray<HTMLElement>(".scroll-hero__story", section);
      const slot = (STORY_LAST - STORY_FIRST) / items.length;
      const hidden = { autoAlpha: 0, filter: `blur(${BLUR}px)` };
      items.forEach((el, i) => {
        const start = STORY_FIRST + i * slot;
        const end = start + slot - 0.02; // pequena pausa vazia entre um texto e o próximo
        tl.fromTo(el, { ...hidden, y: 28 }, { autoAlpha: 1, filter: "blur(0px)", y: 0, duration: STORY_FADE, ease: "power2.out" }, start)
          .to(el, { ...hidden, y: -28, duration: STORY_FADE, ease: "power2.in" }, end - STORY_FADE);
      });
    }, section);

    return () => {
      abort.abort();
      gsap.ticker.remove(sync);
      ctx.revert();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <section ref={sectionRef} className="scroll-hero">
      <div className="scroll-hero__sticky">
        <video
          ref={videoRef}
          className="scroll-hero__video"
          poster={POSTER}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          tabIndex={-1}
          aria-hidden
        />

        {story.map((s, i) => (
          <div key={s.num} className={`scroll-hero__story scroll-hero__story--${i % 2 === 0 ? "left" : "right"}`}>
            <p className="scroll-hero__label">
              <span>{s.num}</span>
              {s.label}
            </p>
            <h2 className="scroll-hero__title">
              {s.title} <em>{s.italic}</em>
            </h2>
            <p className="scroll-hero__copy">{s.copy}</p>
          </div>
        ))}

        <div ref={whiteRef} className="scroll-hero__white" />

        {/* Fim do vídeo: cristais espalhados + "Bem-vindo à The San Barber" */}
        <div className="scroll-hero__gems" aria-hidden>
          {GEMS.map((g, i) => (
            <span
              key={i}
              className="scroll-hero__gem"
              style={
                {
                  left: `${g.x}%`,
                  top: `${g.y}%`,
                  "--gem-s": g.s,
                  // só os cristais "mais perto" ficam desfocados (profundidade)
                  "--gem-filter": g.d > 1.3 ? `blur(${((g.d - 1.1) * 5).toFixed(1)}px)` : "none",
                } as React.CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/brand/crystal.webp" alt="" />
            </span>
          ))}
        </div>

        <h2 className="scroll-hero__welcome" aria-label={`${welcome.kicker} ${welcome.lines.join(" ")}`}>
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
        </h2>
      </div>
    </section>
  );
}
