"use client";

import { useEffect, useRef } from "react";

// Topo do site: o vídeo do rapaz toca sozinho (sem som, em repetição) e o texto gigante
// "WELCOME / THE SAN BARBER" passa POR TRÁS dele.
// Como funciona: o fundo do vídeo é branco puro; uma pequena rotina da placa de vídeo (WebGL)
// troca esse branco por transparente a cada quadro e desenha o rapaz num <canvas> por cima
// do texto. Funciona em Android, iPhone e PC. Se o WebGL falhar, mostra o vídeo normal com
// o texto por cima (nada quebra).
// - Celular (tela em pé): versão 3:4. PC: versão 16:9.
// - O pôster (1º quadro, já recortado) aparece na hora.
// - Pausa quando sai da tela; com "menos movimento" fica só o pôster.
// - Avisa a tela de abertura (Preloader) quando já dá para tocar.
const SRC = {
  mobile: { video: "/videos/hero-mobile.mp4", poster: "/videos/hero-mobile.webp" },
  desktop: { video: "/videos/hero-desktop.mp4", poster: "/videos/hero-desktop.webp" },
};
const PORTRAIT = "(max-aspect-ratio: 1/1)";
const GEMS = [1, 2, 3, 4, 5];

declare global {
  interface Window {
    __heroProgress?: number;
  }
}

function report(p: number) {
  window.__heroProgress = p;
  window.dispatchEvent(new CustomEvent("hero:progress", { detail: p }));
}

const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// 1) branco (claro e sem cor) -> transparente
// 2) a borda do recorte é "apertada" ~2 pixels para dentro e suavizada: tira o contorno
//    cinza-claro (mistura de cabelo/pele com o fundo branco) que aparecia sobre o texto preto
// 3) nos pixels da borda que sobram, tira o "véu" branco da cor
const FRAG = `precision mediump float;uniform sampler2D t;uniform vec2 px;varying vec2 uv;
float al(vec2 p){vec3 c=texture2D(t,p).rgb;float mn=min(min(c.r,c.g),c.b);float mx=max(max(c.r,c.g),c.b);return 1.-smoothstep(.84,.97,mn)*(1.-smoothstep(.05,.12,mx-mn));}
void main(){vec3 c=texture2D(t,uv).rgb;float a0=al(uv);vec2 d=px*2.;
float s=a0+al(uv+vec2(d.x,0.))+al(uv-vec2(d.x,0.))+al(uv+vec2(0.,d.y))+al(uv-vec2(0.,d.y))+al(uv+d)+al(uv-d)+al(uv+vec2(d.x,-d.y))+al(uv+vec2(-d.x,d.y));
float a=a0*smoothstep(.62,1.,s/9.);vec3 f=clamp((c-(1.-max(a,.02)))/max(a,.02),0.,1.);gl_FragColor=vec4(f*a,a);}`;

function setupGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.clearColor(0, 0, 0, 0);
  return gl;
}

type VideoWithRVFC = HTMLVideoElement & {
  requestVideoFrameCallback?: (cb: () => void) => number;
  cancelVideoFrameCallback?: (id: number) => void;
};

export default function HeroVideo({ label }: { label: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const typeRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const v = videoRef.current as VideoWithRVFC | null;
    const canvas = canvasRef.current;
    if (!root || !v || !canvas) return;
    const set = window.matchMedia(PORTRAIT).matches ? "mobile" : "desktop";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      report(1);
      return;
    }

    const gl = setupGL(canvas);
    if (!gl) root.classList.add("is-plain"); // sem WebGL: vídeo normal, texto por cima

    let raf = 0;
    let vfc = 0;
    let running = false;
    // o canvas é desenhado no tamanho real da tela (não no do vídeo): borda do recorte lisa
    const fitCanvas = () => {
      const vw = v.videoWidth;
      const vh = v.videoHeight;
      if (!gl || !vw) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // limite: poupa a placa de vídeo
      const scale = Math.min(canvas.clientWidth / vw, canvas.clientHeight / vh) * dpr;
      const w = Math.max(1, Math.round(vw * scale));
      const h = Math.max(1, Math.round(vh * scale));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      // raio do "aperto" da borda medido em pixels do vídeo
      gl.uniform2f(gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), "px"), 1 / vw, 1 / vh);
    };
    const ro = new ResizeObserver(() => {
      fitCanvas();
      draw();
    });
    ro.observe(canvas);
    const draw = () => {
      if (!gl || v.readyState < 2) return;
      fitCanvas();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = () => {
      if (!running) return;
      draw();
      if (v.requestVideoFrameCallback) vfc = v.requestVideoFrameCallback(loop);
      else raf = requestAnimationFrame(loop);
    };
    const startLoop = () => {
      if (running || !gl) return;
      running = true;
      loop();
    };
    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
      if (vfc && v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(vfc);
    };

    const ready = () => {
      draw();
      root.classList.add("is-ready");
      report(1);
    };
    v.addEventListener("canplay", ready, { once: true });
    v.addEventListener("error", () => report(1), { once: true });
    v.addEventListener("playing", startLoop);
    v.addEventListener("pause", stopLoop);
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
    io.observe(root);
    const onVis = () => (document.visibilityState === "visible" ? tryPlay() : v.pause());
    document.addEventListener("visibilitychange", onVis);
    tryPlay();
    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      v.removeEventListener("playing", startLoop);
      v.removeEventListener("pause", stopLoop);
    };
  }, []);

  // ajusta o tamanho da letra de cada linha para ela ocupar a largura toda
  useEffect(() => {
    const box = typeRef.current;
    if (!box) return;
    const fit = () => {
      const target = box.clientWidth * 0.96;
      box.querySelectorAll<HTMLElement>(".hero-video__line").forEach((el) => {
        el.style.fontSize = "100px";
        const w = el.scrollWidth;
        if (w) el.style.fontSize = `${(100 * target) / w}px`;
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  return (
    <section ref={rootRef} className="hero-video" aria-label={label}>
      <div className="hero-video__stage">
        {/* texto gigante atrás do rapaz: WELCOME na altura da testa, THE SAN BARBER no queixo.
            Cada linha é ajustada para ocupar a largura toda da tela. */}
        <p ref={typeRef} className="hero-video__type">
          <span className="hero-video__line hero-video__line--1">Welcome</span>{" "}
          <span className="hero-video__line hero-video__line--2">The San Barber</span>
        </p>

        {/* diamantes iguais ao que está em cima da cabeça dele */}
        <div className="hero-video__gems" aria-hidden="true">
          {GEMS.map((n) => (
            // eslint-disable-next-line @next/next/no-img-element -- imagem pequena e repetida, já otimizada
            <img key={n} src="/images/brand/plumbob.webp" alt="" width={100} height={166} className={`hero-video__gem hero-video__gem--${n}`} />
          ))}
        </div>

        <picture className="hero-video__poster">
          <source media={PORTRAIT} srcSet={SRC.mobile.poster} />
          <img src={SRC.desktop.poster} alt="" fetchPriority="high" />
        </picture>
        <canvas ref={canvasRef} className="hero-video__canvas" aria-hidden="true" />
        <video ref={videoRef} className="hero-video__video" muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
      </div>
    </section>
  );
}
