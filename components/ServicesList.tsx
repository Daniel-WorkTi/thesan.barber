"use client";

import { useState } from "react";
import Reveal from "./Reveal";
import BookingModal from "./BookingModal";
import { Arrow } from "./Icons";
import type { Content } from "@/app/content";

type Item = Content["services"]["items"][number];

// Lista de serviços e preços. Clicar numa linha abre o calendário de marcação (buk.pt)
// numa janela sobre o site, já com o serviço escolhido.
export default function ServicesList({
  items,
  booking,
  cta,
}: {
  items: Item[];
  booking: Content["ui"]["booking"];
  cta: string;
}) {
  const [bookingFor, setBookingFor] = useState<Item | null>(null);

  return (
    <>
      <ol className="services">
        {items.map((s, i) => (
          <Reveal as="li" key={s.name} delay={i * 50} className="service">
            <div
              className="service__row"
              role="button"
              tabIndex={0}
              aria-label={`${cta}: ${s.name} (${s.price})`}
              onClick={() => setBookingFor(s)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setBookingFor(s);
                }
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

      <BookingModal service={bookingFor?.name ?? null} serviceId={bookingFor?.bookingId} labels={booking} onClose={() => setBookingFor(null)} />
    </>
  );
}
