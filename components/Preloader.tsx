"use client";

import { useEffect, useRef, useState } from "react";

// Tela de abertura: espera a primeira tela e as fontes e mostra o progresso REAL deles
// (página 70%, fontes 30%). O resto (fotos, vídeo, cristal 3D do rodapé) carrega depois.
// Ao sair, avisa a abertura "Bem-vindo" (evento "intro:done") para os cristais subirem.
// Nunca fica presa: cada parte tem um limite de tempo e, no pior caso, o site abre em MAX_MS.
const MIN_MS = 700; // não "pisca" quando tudo já está em cache
const PAGE_MAX_MS = 4000; // não depende só do evento "load" (pode demorar por um recurso lento)
const MAX_MS = 8000; // rede muito lenta: entra no site mesmo assim

export default function Preloader({ label }: { label: string }) {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<"loading" | "leaving" | "gone">("loading");
  const startRef = useRef(0);

  useEffect(() => {
    startRef.current = performance.now();
    // abertura já vista nesta sessão: não repete (ver script no layout)
    // (o CSS já a esconde com .intro-seen; nada a fazer aqui)
    if (document.documentElement.classList.contains("intro-seen")) return;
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
        window.dispatchEvent(new Event("intro:done"));
        leaveTimer = window.setTimeout(() => setState("gone"), 700);
      }, wait + 250);
    };

    const update = () => {
      const p = page * 0.7 + fonts * 0.3;
      setProgress((prev) => Math.max(prev, p));
      if (page && fonts) finish();
    };

    const onLoad = () => {
      page = 1;
      update();
    };
    window.addEventListener("load", onLoad);
    document.fonts.ready.then(() => {
      fonts = 1;
      update();
    });
    const pageTimer = window.setTimeout(onLoad, PAGE_MAX_MS);
    const maxTimer = window.setTimeout(finish, MAX_MS);
    update();

    return () => {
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
