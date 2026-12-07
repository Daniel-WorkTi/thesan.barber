"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import Reveal from "./Reveal";
import BookingModal from "./BookingModal";
import { Arrow } from "./Icons";
import type { Content } from "@/app/content";

type Item = Content["services"]["items"][number];

// Lista de serviços com uma moldura de foto flutuante:
// - desktop: a moldura segue o mouse e mostra a foto da linha sob o cursor;
// - celular: a linha que passa pelo meio da tela vira a ativa conforme a pessoa rola,
//   e a moldura fica flutuando logo acima dela.
// Nos dois casos as fotos deslizam na vertical de uma para a outra.
// Clicar numa linha abre o calendário de marcação (buk.pt) numa janela sobre o site.
export default function ServicesList({
  items,
  booking,
  cta,
}: {
  items: Item[];
  booking: Content["ui"]["booking"];
  cta: string;
}) {
  const [bookingFor, setBookingFor] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const [last, setLast] = useState(0); // mantém a última foto durante o fade de saída

  const activate = (i: number) => {
    setActive(i);
    if (i >= 0) setLast(i);
  };

  useEffect(() => {
    const list = listRef.current;
    const frame = frameRef.current;
    if (!list || !frame) return;

    // ---------- Desktop: segue o mouse ----------
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const xTo = gsap.quickTo(frame, "x", { duration: 0.55, ease: "power3" });
      const yTo = gsap.quickTo(frame, "y", { duration: 0.55, ease: "power3" });
      const rTo = gsap.quickTo(frame, "rotation", { duration: 0.6, ease: "power3" });
      let prevX = 0;

      const onEnter = (e: MouseEvent) => {
        // começa já na posição do mouse (sem "voar" do canto da tela)
        gsap.set(frame, { x: e.clientX, y: e.clientY, rotation: 0 });
        prevX = e.clientX;
      };
      const onMove = (e: MouseEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        rTo(gsap.utils.clamp(-8, 8, (e.clientX - prevX) * 0.6)); // leve inclinação
        prevX = e.clientX;
      };

      list.addEventListener("mouseenter", onEnter);
      list.addEventListener("mousemove", onMove);
      return () => {
        list.removeEventListener("mouseenter", onEnter);
        list.removeEventListener("mousemove", onMove);
      };
    }

    // ---------- Celular: ativa pelo scroll ----------
    const place = () =>
      gsap.set(frame, { x: window.innerWidth * 0.62, y: window.innerHeight * 0.5 + 24, rotation: -4 });
    place();
    window.addEventListener("resize", place);

    const rows = Array.from(list.querySelectorAll<HTMLElement>(".service__row"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) activate(rows.indexOf(e.target as HTMLElement));
        });
        // nenhuma linha no meio da tela → esconde a moldura
        const anyCentered = rows.some((r) => {
          const b = r.getBoundingClientRect();
          const mid = window.innerHeight / 2;
          return b.top <= mid && b.bottom >= mid;
        });
        if (!anyCentered) setActive(-1);
      },
      { rootMargin: "-50% 0px -50% 0px" }, // linha fina no meio da tela
    );
    rows.forEach((r) => io.observe(r));

    return () => {
      io.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  const shown = active >= 0 ? active : last;

  return (
    <>
      <ol ref={listRef} className="services" onMouseLeave={() => matchMedia("(pointer: fine)").matches && setActive(-1)}>
        {items.map((s, i) => (
          <Reveal as="li" key={s.name} delay={i * 50} className="service">
            <div
              className={`service__row ${active === i ? "is-active" : ""}`}
              role="button"
              tabIndex={0}
              aria-label={`${cta}: ${s.name} (${s.price})`}
              onClick={() => setBookingFor(s.name)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setBookingFor(s.name);
                }
              }}
              onMouseEnter={(e) => {
                if (e.nativeEvent instanceof MouseEvent && matchMedia("(pointer: fine)").matches) activate(i);
              }}
            >
              <span className="service__num">{String(i + 1).padStart(2, "0")}</span>
              <div className="service__info">
                <div className="service__line">
                  <h3>{s.name}</h3>
                  <span className="service__dots" aria-hidden />
                  <span className="service__price">{s.price}</span>
                </div>
                <p>{s.description}</p>
                <span className="service__cta" aria-hidden>
                  {cta} <Arrow />
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>

      <div ref={frameRef} className={`service-frame ${active >= 0 ? "is-on" : ""}`} aria-hidden>
        <div className="service-frame__track" style={{ transform: `translateY(-${shown * 100}%)` }}>
          {items.map((s) => (
            <div className="service-frame__slide" key={s.name}>
              <Image src={s.image} alt="" fill sizes="280px" />
            </div>
          ))}
        </div>
      </div>

      <BookingModal service={bookingFor} labels={booking} onClose={() => setBookingFor(null)} />
    </>
  );
}
