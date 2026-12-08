"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Content } from "@/app/content";
import { Arrow } from "./Icons";

// Janela sobre o site com o calendário do buk.pt.
// O iframe só é criado quando a janela abre (o site continua leve até o clique).
export default function BookingModal({
  service,
  serviceId,
  labels,
  onClose,
}: {
  service: string | null;
  serviceId?: string; // abre o buk.pt já neste serviço (sem passar pela lista)
  labels: Content["ui"]["booking"];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [loaded, setLoaded] = useState(false);
  const open = service !== null;
  const url = (base: string) => (serviceId ? `${site.bookingUrl}/service/${serviceId}` : base);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setLoaded(false);
      dialog.showModal();
      document.documentElement.classList.add("is-locked"); // trava o scroll da página atrás
    }
    if (!open && dialog.open) dialog.close();
    return () => document.documentElement.classList.remove("is-locked");
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="booking"
      aria-label={labels.title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // clique fora da caixa fecha
      }}
    >
      <div className="booking__box">
        <header className="booking__head">
          <div>
            <p className="eyebrow">{labels.title}</p>
            {service && <h3>{service}</h3>}
            {service && <p className="booking__hint">{labels.hint.replace("{service}", service)}</p>}
          </div>
          <button type="button" className="booking__close" onClick={onClose} aria-label={labels.close}>
            <span />
            <span />
          </button>
        </header>

        <div className="booking__frame">
          {!loaded && <p className="booking__loading">{labels.loading}</p>}
          {open && (
            <iframe
              src={url(site.bookingEmbedUrl)}
              title={labels.title}
              onLoad={() => setLoaded(true)}
              allow="payment"
            />
          )}
        </div>

        <a href={url(site.bookingUrl)} className="booking__newtab" target="_blank" rel="noreferrer">
          {labels.newTab} <Arrow />
        </a>
      </div>
    </dialog>
  );
}
