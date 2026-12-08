"use client";

import { useEffect, useRef, useState } from "react";

// Tela de abertura: prepara a experiência antes de mostrar o site. Espera os recursos
// essenciais — o início da animação do topo (HERO_ENOUGH dos arquivos + o 1º quadro pronto na tela), as
// fontes e a primeira tela — e mostra o progresso REAL deles. O que não é essencial
// (foto do topo, galeria, Instagram, cristal 3D do rodapé) carrega depois, sob demanda.
// Peso no número mostrado: animação 85%, página 10%, fontes 5%.
// Nunca fica presa: um arquivo que falha conta como resolvido, cada parte tem um limite
// de tempo e, no pior caso, o site abre em MAX_MS (o pôster da animação já está na tela).
const MIN_MS = 700; // não "pisca" quando tudo já está em cache
const PAGE_MAX_MS = 4000; // não depende só do evento "load" (pode demorar por um recurso lento)
const MAX_MS = 8000; // rede muito lenta: entra no site mesmo assim
// Parte da animação que precisa estar baixada para abrir. Os quadros chegam pela ordem do
// scroll (do 1º em diante); o resto continua a baixar por trás, à frente da pessoa.
const HERO_ENOUGH = 0.4;

export default function Preloader({ label }: { label: string }) {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<"loading" | "leaving" | "gone">("loading");
  const startRef = useRef(0);

  useEffect(() => {
    startRef.current = performance.now();
    // abertura já vista nesta sessão: não repete (ver script no layout)
    // (o CSS já a esconde com .intro-seen; nada a fazer aqui)
    if (document.documentElement.classList.contains("intro-seen")) return;
    let hero = document.querySelector(".scroll-hero") ? Math.min(1, (window.__heroProgress ?? 0) / HERO_ENOUGH) : 1;
    let page = document.readyState === "complete" ? 1 : 0;
    let fonts = 0;
    let finished = false;
    let leaveTimer = 0;

    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(1);
      try {
        sessionStorage.setItem("tsb-intro", "1");
      } catch {}
      const wait = Math.max(0, MIN_MS - (performance.now() - startRef.current));
      leaveTimer = window.setTimeout(() => {
        setState("leaving");
        leaveTimer = window.setTimeout(() => setState("gone"), 700);
      }, wait + 250);
    };

    const update = () => {
      const p = hero * 0.85 + page * 0.1 + fonts * 0.05;
      setProgress((prev) => Math.max(prev, p));
      if (hero >= 1 && page && fonts) finish();
    };

    const onHero = (e: Event) => {
      hero = Math.min(1, (e as CustomEvent<number>).detail / HERO_ENOUGH);
      update();
    };
    const onLoad = () => {
      page = 1;
      update();
    };
    window.addEventListener("hero:progress", onHero);
    window.addEventListener("load", onLoad);
    document.fonts.ready.then(() => {
      fonts = 1;
      update();
    });
    const pageTimer = window.setTimeout(onLoad, PAGE_MAX_MS);
    const maxTimer = window.setTimeout(finish, MAX_MS);
    update();

    return () => {
      window.removeEventListener("hero:progress", onHero);
      window.removeEventListener("load", onLoad);
      window.clearTimeout(pageTimer);
      window.clearTimeout(maxTimer);
      window.clearTimeout(leaveTimer);
    };
  }, []);

  if (state === "gone") return null;

  const pct = Math.round(progress * 100);
  return (
    <div className={`preloader${state === "leaving" ? " is-leaving" : ""}`} role="status" aria-live="polite" aria-label={label}>
      <div className="preloader__inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="preloader__crystal" src="/images/brand/crystal.webp" alt="" width={254} height={480} />
        <p className="preloader__brand">The San Barber</p>
        <div className="preloader__bar" aria-hidden>
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <p className="preloader__pct" aria-hidden>
          {pct}%
        </p>
      </div>
    </div>
  );
}
