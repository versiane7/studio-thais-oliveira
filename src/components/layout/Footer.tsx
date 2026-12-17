"use client";

import { useEffect, useRef } from "react";

import { SITE } from "@/lib/data";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const LINKS = [
  {
    title: "Studio",
    items: [
      { label: "Efeitos", href: "#efeitos" },
      { label: "O espaço", href: "#studio" },
      { label: "Cursos", href: "#cursos" },
    ],
  },
  {
    title: "Contato",
    items: [
      { label: "WhatsApp", href: SITE.whatsapp },
      { label: "Instagram", href: SITE.instagram },
      { label: "Como chegar", href: SITE.maps },
    ],
  },
];

/** Rodapé na cor da marca, com a assinatura gigante subindo do chão. */
export function Footer() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = ref.current;
    if (!footer || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(footer);
      gsap.from(q(".footer__mark span"), {
        yPercent: 100,
        duration: 1.4,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: q(".footer__mark")[0], start: "top 95%", once: true },
      });
      gsap.from(q(".footer__claim .craft__reveal"), {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: footer, start: "top 70%", once: true },
      });
    }, footer);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={ref} className="footer" data-tone="brand">
      <div className="footer__top">
        <h2 className="footer__claim">
          <span className="craft__mask"><span className="craft__reveal">Seu olhar</span></span>
          <span className="craft__mask"><span className="craft__reveal">merece exclusividade.</span></span>
        </h2>
        <a className="footer__cta" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
          Agendar no WhatsApp
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </a>
      </div>

      <div className="footer__links">
        {LINKS.map((col) => (
          <div key={col.title}>
            <p>{col.title}</p>
            <ul>
              {col.items.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="footer__legal">
          Studio Thais Oliveira · Cílios & cursos
          <br />
          {SITE.address}
          <br />
          {SITE.handle}
        </p>
      </div>

      <p className="footer__mark" aria-hidden="true">
        {Array.from("THAIS").map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </p>
    </footer>
  );
}
