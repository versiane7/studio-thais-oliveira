"use client";

import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { NAV, SITE } from "@/lib/data";
import { ScrollTrigger } from "@/lib/gsap";

/**
 * Cabeçalho fixo. Cada seção declara `data-tone="light|dark"`; quando uma
 * seção clara passa por baixo do menu, ele troca de tinta. Rolar para baixo
 * recolhe o menu, rolar para cima traz de volta.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;

    const triggers = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]")).map((section) =>
      ScrollTrigger.create({
        trigger: section,
        start: "top 40px",
        end: "bottom 40px",
        onToggle: (self) => {
          if (self.isActive) header.dataset.tone = section.dataset.tone ?? "dark";
        },
      }),
    );

    const hide = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        header.classList.toggle("is-hidden", self.direction === 1 && self.scroll() > 200);
      },
    });

    return () => {
      triggers.forEach((t) => t.kill());
      hide.kill();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <header ref={ref} className={`site-header${open ? " is-open" : ""}`} data-tone="dark">
      <a href="#top" className="site-header__logo" aria-label="Studio Thais Oliveira, início">
        <Logo />
      </a>

      <nav className="site-header__nav" aria-label="Seções">
        {NAV.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="site-header__tools">
        <a href={SITE.maps} target="_blank" rel="noopener noreferrer" aria-label="Como chegar" className="icon-btn">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
        </a>
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="icon-btn">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" /><circle cx="12" cy="12" r="3.6" /></svg>
        </a>
        <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="icon-btn">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5 5.6 16a8 8 0 1 1 2.9 2.7z" /></svg>
        </a>
        <button
          type="button"
          className="icon-btn site-header__burger"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? "M6 6l12 12M18 6 6 18" : "M4 9h16M4 15h16"} /></svg>
        </button>
      </div>
    </header>

    {/* Fora do <header>: o transform dele prenderia um filho `fixed`. */}
    <nav id="menu" className={`mobile-menu${open ? " is-open" : ""}`} aria-label="Menu" inert={!open}>
      {NAV.map((item) => (
        <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
          {item.label}
        </a>
      ))}
      <a className="btn-accent" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
        Agendar no WhatsApp
      </a>
    </nav>
    </>
  );
}
