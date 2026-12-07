"use client";

import { useState } from "react";
import BookingModal from "./BookingModal";
import { Arrow, Scissors } from "./Icons";
import type { Content } from "@/app/content";

// Faixa "Visual limpo. Impacto forte." da seção final: é um botão que abre
// o calendário de marcação (buk.pt) na mesma janela sobre o site dos serviços.
export default function CtaSign({ text, booking }: { text: string; booking: Content["ui"]["booking"] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="cta__sign" onClick={() => setOpen(true)} aria-label={`${booking.title}: ${text}`}>
        <Scissors size={26} />
        <strong>{text}</strong>
        <span className="cta__sign-go" aria-hidden>
          <Arrow size={14} />
        </span>
      </button>
      {/* "" abre a janela sem nome de serviço */}
      <BookingModal service={open ? "" : null} labels={booking} onClose={() => setOpen(false)} />
    </>
  );
}
