"use client";

import { useEffect, useRef } from "react";

import { COURSES, SITE } from "@/lib/data";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * "Cursos" — tudo lado a lado numa prateleira só, sem caixas: cada
 * produto pousa sobre a mesma linha de base. Ao passar o mouse, ele sobe e
 * ganha a órbita do hero embaixo.
 */
export function Courses() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);
      const tl = gsap.timeline({ scrollTrigger: { trigger: q(".lineup__shelf")[0], start: "top 80%", once: true } });
      /* A entrada anima o invólucro (.lineup__img), nunca o <img>: o hover do
         CSS tem `transition: transform` na imagem e brigaria com o GSAP. Os
         valores finais são explícitos e limpos no fim, para nada ficar preso
         no meio do caminho por cima dos nomes e preços. */
      tl.fromTo(q(".lineup__base"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", clearProps: "transform" }, 0)
        .fromTo(
          q(".lineup__img"),
          { yPercent: 40, opacity: 0, rotation: -6 },
          { yPercent: 0, opacity: 1, rotation: 0, duration: 1.3, stagger: 0.08, ease: "expo.out", clearProps: "transform,opacity" },
          0.35,
        )
        .fromTo(
          q(".lineup__meta"),
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" },
          0.6,
        );

      gsap.from(q(".lineup__head .craft__reveal"), {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="cursos" ref={sectionRef} className="lineup" data-tone="light">
      <div className="lineup__head">
        <h2 className="lineup__title">
          <span className="craft__mask"><span className="craft__reveal">Aprenda</span></span>
          <span className="craft__mask"><span className="craft__reveal craft__soft">comigo.</span></span>
        </h2>
        <a className="link-arrow" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
          Falar sobre os cursos
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </a>
      </div>

      <ul className="lineup__shelf">
        {COURSES.map((item) => (
          <li key={item.name} className="lineup__item">
            <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
              <span className="lineup__img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.img} alt={`${item.kind}: ${item.name}`} width={1400} height={1400} loading="lazy" />
                <svg className="lineup__orbit" viewBox="0 0 200 40" aria-hidden="true">
                  <ellipse cx="100" cy="20" rx="96" ry="16" />
                </svg>
              </span>
              <span className="lineup__meta">
                <strong>{item.name}</strong>
                <span>{item.kind}</span>
                <span className="lineup__price">{item.cta}</span>
              </span>
            </a>
          </li>
        ))}
        <li className="lineup__base" aria-hidden="true" />
      </ul>
    </section>
  );
}
