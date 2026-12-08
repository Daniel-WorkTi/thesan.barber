"use client";

import type { MouseEvent } from "react";
import { locales, type Locale } from "@/app/content";

// Guarda o idioma escolhido num cookie (lido pelo proxy.ts)
function saveLocale(next: Locale) {
  document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
}

// Seletor PT | EN. Salva a escolha num cookie (lido pelo proxy.ts) e mantém a seção atual (#hash).
export default function LangSwitch({ lang, label }: { lang: Locale; label: string }) {
  const choose = (e: MouseEvent<HTMLAnchorElement>, next: Locale) => {
    saveLocale(next);
    e.currentTarget.href = `/${next}${window.location.hash}`;
  };

  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {locales.map((l) => (
        <a
          key={l}
          href={`/${l}`}
          hrefLang={l === "pt" ? "pt-BR" : "en"}
          aria-current={l === lang ? "true" : undefined}
          className={l === lang ? "is-active" : ""}
          onClick={(e) => choose(e, l)}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
