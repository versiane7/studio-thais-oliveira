"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { LOOKS, SITE } from "@/lib/data";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { clamp, prefersReducedMotion } from "@/lib/motion";

const N = LOOKS.length;

/**
 * "Efeitos" — os sete looks do studio, como um seletor que gira com o scroll.
 * Um índice contínuo `f` (0 → N-1) comanda tudo: o fundo interpola entre as
 * cores vizinhas, a lista de nomes rola como a roda de um seletor e cada
 * look entra por uma cortina de baixo para cima enquanto o anterior se
 * dissolve.
 */
export function Effects() {
  const sectionRef = useRef<HTMLElement>(null);
  const wheelRef = useRef<HTMLOListElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const wheel = wheelRef.current;
    if (!section || !wheel) return;

    const imgs = Array.from(section.querySelectorAll<HTMLElement>(".colors__shot"));
    const names = Array.from(wheel.children) as HTMLElement[];
    const swatches = Array.from(section.querySelectorAll<HTMLElement>(".colors__swatch"));
    const bgs = LOOKS.map((c) => c.bg);
    const inks = LOOKS.map((c) => c.ink);

    const render = (f: number) => {
      const i0 = Math.floor(f);
      const i1 = Math.min(N - 1, i0 + 1);
      const t = f - i0;
      section.style.setProperty("--bg", gsap.utils.interpolate(bgs[i0], bgs[i1], t));
      section.style.setProperty("--tint", gsap.utils.interpolate(inks[i0], inks[i1], t));
      section.style.setProperty("--f", String(f));

      imgs.forEach((img, i) => {
        const enter = clamp(i - f, 0, 1); // 1 = ainda abaixo, 0 = no lugar
        const leave = clamp(f - i, 0, 1); // 0 = no lugar, 1 = já passou
        /* Camadas fora de cena saem da composição: nada de pintar 7 looks por quadro. */
        const hidden = enter >= 1 || leave >= 1;
        img.style.visibility = hidden ? "hidden" : "visible";
        if (hidden) return;
        img.style.clipPath = `inset(${enter * 100}% 0 0 0)`;
        img.style.opacity = String(1 - leave);
        img.style.transform = `translateY(${enter * 18 - leave * 6}%) rotate(${enter * 10 - leave * 8}deg) scale(${1 - leave * 0.12})`;
      });

      names.forEach((n, i) => {
        const d = Math.abs(i - f);
        n.style.opacity = String(clamp(1 - d * 0.72, 0.08, 1));
      });
      wheel.style.transform = `translateY(calc(${-f} * var(--row)))`;

      const active = Math.round(f);
      swatches.forEach((s, i) => s.classList.toggle("is-active", i === active));
      if (countRef.current) countRef.current.textContent = String(active + 1).padStart(2, "0");
      if (ctaRef.current) ctaRef.current.textContent = LOOKS[active].name;
    };

    render(0);
    if (prefersReducedMotion()) return;

    /* O fundo escurece no meio da seção: o menu troca de tinta junto. */
    const header = document.querySelector<HTMLElement>(".site-header");
    const darkFrom = LOOKS.findIndex((c) => c.dark);

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const f = self.progress * (N - 1);
        render(f);
        const tone = f >= darkFrom - 0.5 ? "dark" : "light";
        section.dataset.tone = tone;
        if (header && self.isActive) header.dataset.tone = tone;
      },
    });

    return () => st.kill();
  }, []);

  return (
    <section
      id="efeitos"
      ref={sectionRef}
      className="colors"
      data-tone="light"
      style={{ "--count": N } as CSSProperties}
    >
      <div className="colors__sticky">
        <h2 className="colors__title">
          Sete efeitos.
          <br />
          <span>Um é o seu.</span>
        </h2>

        <div className="colors__wheel-wrap" aria-hidden="true">
          <ol ref={wheelRef} className="colors__wheel">
            {LOOKS.map((c) => (
              <li key={c.name}>{c.name}</li>
            ))}
          </ol>
        </div>

        <div className="colors__stage">
          {LOOKS.map((c, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={c.name}
              className="colors__shot"
              src={c.img}
              alt={`Cliente do studio, efeito ${c.name}`}
              width={1400}
              height={1400}
              loading="lazy"
              style={{ zIndex: i + 1 }}
            />
          ))}
        </div>

        <div className="colors__foot">
          <p className="colors__model">
            Do leve ao intenso
            <span>
              <span ref={countRef}>01</span> / {String(N).padStart(2, "0")}
            </span>
          </p>
          <ul className="colors__swatches" aria-label="Efeitos disponíveis">
            {LOOKS.map((c) => (
              <li key={c.name} className="colors__swatch" style={{ "--sw": c.bg } as CSSProperties} title={c.name}>
                <span className="sr-only">{c.name}</span>
              </li>
            ))}
          </ul>
          <a className="link-arrow" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
            <span>
              Agendar <span ref={ctaRef}>{LOOKS[0].name}</span>
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}
