"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Content } from "@/app/content";

// O "vídeo" do topo é uma sequência de 120 imagens WebP desenhadas num <canvas>
// (técnica das páginas de produto da Apple): desenhar uma imagem pronta é muito mais leve
// do que pedir para o navegador pular de um ponto a outro de um vídeo a cada quadro de scroll.
// - PC: 1280 px de largura, vídeo inteiro (public/hero-frames/v3/desktop)
// - Celular: recorte central 3:4 em pé, 720×960 (v3/mobile)
// Entre dois quadros, o canvas mistura os dois (transição contínua, sem "saltos").
const FRAMES = 120;
type FrameSet = "desktop" | "mobile";
type Drawable = ImageBitmap | HTMLImageElement;
const framePath = (set: FrameSet, i: number) =>
  `/hero-frames/v3/${set}/${String(i + 1).padStart(3, "0")}.webp`;

// Memória: quantos quadros ficam descomprimidos ao mesmo tempo (janela em volta do scroll).
// Celular: 14 × 720×960×4 bytes ≈ 39 MB. PC: 12 × 1280×720×4 bytes ≈ 44 MB.
// (A pasta "v3" muda quando os quadros mudarem: permite cache longo no navegador/CDN.)
const CACHE = { mobile: 14, desktop: 12 };
// Resolução máxima do canvas (os quadros têm 720/1280 px; mais do que isso só gasta)
const DPR_MAX = { mobile: 2, desktop: 1.25 };
const FETCH_CONCURRENCY = 6;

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
    // downloads começados pelo script do layout, antes do React (ver app/[lang]/layout.tsx)
    __heroPrefetch?: { set: FrameSet; blobs: Record<number, Promise<Blob> | null | undefined> };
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

    // ---------- Motor da sequência ----------
    // 1. Baixa os arquivos (comprimidos, ~10 KB cada) começando pelos quadros mais perto da
    //    posição atual do scroll, 6 de cada vez. Os arquivos ficam guardados (100 × ~10 KB).
    // 2. Só DESCOMPRIME (imagem pronta para desenhar, ~1,5–3,5 MB cada) uma janela de quadros
    //    em volta da posição atual; os que se afastam são liberados da memória.
    // 3. Desenha só quando o quadro muda. Enquanto nenhum quadro está pronto, o pôster
    //    (1º quadro, em <img>) fica visível por baixo: a tela nunca fica vazia.
    const mq = window.matchMedia("(max-aspect-ratio: 1/1)");
    let portrait = mq.matches;
    let set: FrameSet = portrait ? "mobile" : "desktop";
    let abort = new AbortController();
    let blobs: (Blob | null)[] = [];
    let failed = new Set<number>();
    let fetching = new Set<number>();
    let decoding = new Set<number>();
    const bitmaps = new Map<number, Drawable>();
    let cancelled = false;
    let current = 0; // quadro pedido pelo scroll
    let direction = 1; // sentido do scroll (prioriza os quadros "à frente")
    let drawn = -1;
    let pos = 0; // posição exata (com fração) pedida pelo scroll
    let drawnMix = -1;
    let movedAt = 0; // último movimento do scroll
    let settled = true; // parado: desenha o quadro exato, sem mistura
    let dirty = true; // algo mudou (scroll, quadro novo pronto, tamanho)
    let resized = true; // o canvas mudou de tamanho: redesenha mesmo se o quadro for igual
    let ready = false;

    const cacheSize = () => (portrait ? CACHE.mobile : CACHE.desktop);
    // distância "ponderada": quadros à frente no sentido do scroll vêm antes dos de trás
    const distance = (i: number) => {
      const d = i - current;
      return d * direction >= 0 ? Math.abs(d) : Math.abs(d) * 1.6;
    };
    const byDistance = (list: number[]) => list.sort((a, b) => distance(a) - distance(b));

    // Progresso real para a tela de abertura: arquivos de quadros já baixados (ou que
    // falharam — não travam a entrada) + o 1º quadro já descomprimido e desenhado.
    // A descompressão dos demais acontece sob demanda, em volta da posição do scroll.
    const reportReady = () => {
      let n = 0;
      for (let i = 0; i < FRAMES; i++) if (blobs[i] || failed.has(i)) n++;
      report(Math.min(1, (n + (ready ? 1 : 0)) / (FRAMES + 1)));
    };

    const pumpFetch = () => {
      if (cancelled) return;
      const todo: number[] = [];
      for (let i = 0; i < FRAMES; i++) if (!blobs[i] && !failed.has(i) && !fetching.has(i)) todo.push(i);
      for (const i of byDistance(todo).slice(0, FETCH_CONCURRENCY - fetching.size)) {
        fetching.add(i);
        const mySet = set;
        const signal = abort.signal;
        // aproveita o download já começado pelo script do layout (só serve uma vez)
        const pre = window.__heroPrefetch;
        const early = pre?.set === set ? pre.blobs[i] : null;
        if (pre) pre.blobs[i] = null;
        (early ??
          fetch(framePath(set, i), { signal }).then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.blob();
          }))
          .then((b) => {
            if (mySet !== set) return;
            blobs[i] = b;
          })
          .catch(() => {
            if (mySet === set && !signal.aborted) failed.add(i); // não trava: segue sem esse quadro
            if (i === 0 && mySet === set && !signal.aborted) ready = true; // sem 1º quadro: fica o pôster
          })
          .finally(() => {
            if (mySet !== set) return;
            fetching.delete(i);
            reportReady();
            pumpDecode();
            pumpFetch();
          });
      }
    };

    const decode = (b: Blob): Promise<Drawable> =>
      typeof createImageBitmap === "function"
        ? createImageBitmap(b)
        : new Promise((res, rej) => {
            // navegadores antigos: <img> a partir do arquivo em memória
            const url = URL.createObjectURL(b);
            const img = new Image();
            img.onload = () => {
              URL.revokeObjectURL(url);
              res(img);
            };
            img.onerror = rej;
            img.src = url;
          });

    const release = (d: Drawable) => {
      if ("close" in d) d.close();
    };

    // mantém na memória só os quadros mais próximos da posição atual
    const evict = () => {
      const max = cacheSize();
      if (bitmaps.size <= max) return;
      const far = [...bitmaps.keys()].sort((a, b) => distance(b) - distance(a));
      for (const i of far.slice(0, bitmaps.size - max)) {
        if (i === drawn) continue; // o que está na tela fica
        release(bitmaps.get(i)!);
        bitmaps.delete(i);
      }
    };

    const pumpDecode = () => {
      if (cancelled) return;
      const half = Math.floor(cacheSize() / 2);
      const todo: number[] = [];
      for (let i = Math.max(0, current - half); i <= Math.min(FRAMES - 1, current + half); i++)
        if (blobs[i] && !bitmaps.has(i) && !decoding.has(i)) todo.push(i);
      for (const i of byDistance(todo).slice(0, 2 - decoding.size)) {
        decoding.add(i);
        const mySet = set;
        decode(blobs[i]!)
          .then((d) => {
            if (cancelled || mySet !== set) return release(d);
            bitmaps.set(i, d);
            dirty = true;
            evict();
          })
          .catch(() => {})
          .finally(() => {
            if (mySet !== set) return;
            decoding.delete(i);
            pumpDecode();
          });
      }
    };

    // posição com fração: o quadro base decide o que baixar/descomprimir; a fração, a mistura
    const setPos = (f: number) => {
      pos = f;
      movedAt = performance.now();
      settled = false;
      dirty = true;
      setCurrent(Math.floor(f));
    };

    const setCurrent = (f: number) => {
      if (f === current) return;
      direction = f > current ? 1 : -1;
      current = f;
      dirty = true;
      pumpDecode();
      pumpFetch();
    };

    // começa (ou recomeça, ao girar o celular) com o conjunto certo de quadros
    const start = () => {
      abort.abort();
      abort = new AbortController();
      bitmaps.forEach(release);
      bitmaps.clear();
      blobs = new Array(FRAMES).fill(null);
      failed = new Set();
      fetching = new Set();
      decoding = new Set();
      drawn = -1;
      dirty = true;
      reportReady();
      pumpFetch();
    };

    // ---------- Desenho ----------
    // Usa o quadro pronto mais próximo do pedido (se o scroll chegar antes do arquivo)
    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (bitmaps.has(i - d)) return i - d;
        if (bitmaps.has(i + d)) return i + d;
      }
      return -1;
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, portrait ? DPR_MAX.mobile : DPR_MAX.desktop);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      resized = true;
      dirty = true;
    };

    const draw = () => {
      // parou de rolar há 120 ms: redesenha uma vez com o quadro exato (sem "fantasma")
      if (!settled && performance.now() - movedAt > 120) {
        settled = true;
        dirty = true;
      }
      if (!dirty) return;
      dirty = false;
      // quadro de baixo e o seguinte; se os dois estão prontos, mistura pela fração do scroll
      const base = Math.min(FRAMES - 1, Math.floor(pos));
      const next = bitmaps.get(base + 1);
      // em movimento: mistura os dois quadros (parece desfoque de movimento natural);
      // parado: só o quadro mais próximo, nítido
      let mix = settled ? 0 : Math.round((pos - base) * 16) / 16; // 16 passos: poupa redesenhos
      let idx = settled ? Math.min(FRAMES - 1, Math.round(pos)) : base;
      if (!bitmaps.has(idx) || (mix > 0 && !next)) {
        idx = nearest(Math.round(pos));
        mix = 0;
      }
      if (idx < 0) return; // nada pronto ainda: o pôster continua visível
      if (idx === drawn && mix === drawnMix && !resized) return;
      resized = false;
      const img = bitmaps.get(idx)!;
      const W = canvas.width;
      const H = canvas.height;
      const iw = img.width;
      const ih = img.height;
      // PC: "contain" ancorado embaixo (a camiseta encosta na borda). Celular: "cover".
      const scale = portrait ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih);
      // celular (cover): 2 px a mais e posição inteira, para não sobrar fio claro na borda
      const extra = portrait ? 2 : 0;
      const dw = Math.ceil(iw * scale) + extra;
      const dh = Math.ceil(ih * scale) + extra;
      const dx = Math.floor((W - dw) / 2);
      const dy = H - dh + (portrait ? 1 : 0);
      c.fillStyle = "#fff";
      c.fillRect(0, 0, W, H);
      c.drawImage(img, dx, dy, dw, dh);
      if (mix > 0 && next) {
        c.globalAlpha = mix;
        c.drawImage(next, dx, dy, dw, dh);
        c.globalAlpha = 1;
      }

      // No PC: esfuma as laterais e o topo para o branco. O fundo do vídeo já é branco.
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
      drawnMix = mix;
      if (!ready) {
        ready = true;
        canvas.classList.add("is-ready"); // o canvas cobre o pôster
        reportReady();
      }
    };

    // girar o celular: troca de conjunto de quadros (só nesse momento baixa o outro)
    const onOrientation = () => {
      portrait = mq.matches;
      const next: FrameSet = portrait ? "mobile" : "desktop";
      size();
      if (next !== set) {
        set = next;
        start();
      }
    };
    mq.addEventListener("change", onOrientation);

    size();
    start();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    // só desenha enquanto o topo está na tela (o gsap.ticker já usa requestAnimationFrame
    // e o navegador pausa sozinho quando a aba fica em segundo plano)
    let ticking = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !ticking) {
        gsap.ticker.add(draw);
        ticking = true;
        resized = dirty = true;
      } else if (!e.isIntersecting && ticking) {
        gsap.ticker.remove(draw);
        ticking = false;
      }
    });
    io.observe(section);

    const ctx = gsap.context(() => {
      const state = { f: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          // Toque: a rolagem nativa do celular já tem inércia suave, então segue o dedo quase
          // direto (0.15 s). Mouse/roda: a roda anda "aos saltos", 0.35 s suaviza sem atrasar.
          scrub: window.matchMedia("(pointer: coarse)").matches ? 0.15 : 0.35,
        },
      });

      tl.to(
        state,
        {
          f: FRAMES - 1,
          duration: VIDEO_END,
          onUpdate: () => setPos(state.f),
        },
        0,
      )
        .fromTo(white, { opacity: 0 }, { opacity: 1, duration: VIDEO_END - FADE_START }, FADE_START)
        .set(tl, {}, 1); // garante que a linha do tempo vai até 1

      // O balanço contínuo dos cristais só roda no trecho em que eles aparecem
      const gemsBox = section.querySelector<HTMLElement>(".scroll-hero__gems");
      ScrollTrigger.create({
        trigger: section,
        start: () => `top+=${(section.offsetHeight - window.innerHeight) * GEMS_START} top`,
        end: "bottom top",
        toggleClass: { targets: gemsBox!, className: "is-active" },
      });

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
      abort.abort();
      ro.disconnect();
      io.disconnect();
      mq.removeEventListener("change", onOrientation);
      gsap.ticker.remove(draw);
      bitmaps.forEach(release);
      bitmaps.clear();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="scroll-hero">
      <div className="scroll-hero__sticky">
        {/* Pôster: 1º quadro, visível na hora (e se algo falhar). Só baixa a versão da tela. */}
        <picture className="scroll-hero__poster">
          <source media="(max-aspect-ratio: 1/1)" srcSet={framePath("mobile", 0)} />
          <img src={framePath("desktop", 0)} alt="" fetchPriority="high" decoding="async" />
        </picture>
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
