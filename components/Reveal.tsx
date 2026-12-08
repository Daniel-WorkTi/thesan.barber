"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

// Um único IntersectionObserver para todos os <Reveal> da página (antes era um por elemento,
// ~40 observadores). Cada elemento entra uma vez e deixa de ser observado.
let shared: IntersectionObserver | null = null;
const observer = () =>
  (shared ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        shared!.unobserve(e.target);
      }),
    { rootMargin: "0px 0px -10% 0px" },
  ));

// Fade + subida suave quando o elemento entra na tela (equivalente às animações "appear" do Framer).
export default function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = observer();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
