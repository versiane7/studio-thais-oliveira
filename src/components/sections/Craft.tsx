"use client";

import { useEffect, useRef } from "react";

import { CRAFT } from "@/lib/data";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * "Técnica" — o atendimento em três tempos, tudo preso ao scroll:
 * 1. a macro do acabamento ocupa a tela e recua, como uma câmera se afastando;
 * 2. o espelho assume o centro;
 * 3. linhas de cota nascem do olhar e apontam o que importa.
 */
export function Craft() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });

      tl.fromTo(q(".craft__macro"), { scale: 1.45, yPercent: 6 }, { scale: 0.92, yPercent: 0, duration: 0.42 }, 0)
        .to(q(".craft__macro"), { opacity: 0, duration: 0.12 }, 0.34)
        .to(q(".craft__head"), { y: -60, opacity: 0, duration: 0.12, ease: "power2.in" }, 0.3)
        .fromTo(q(".craft__product"), { scale: 0.7, opacity: 0, rotation: 6 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.2, ease: "power2.out" }, 0.3)
        .from(q(".craft__name"), { opacity: 0, y: 30, duration: 0.1 }, 0.46);

      /* O título já entra enquanto a seção sobe: nada de tela vazia. */
      gsap.from(q(".craft__head .craft__reveal"), {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 65%", once: true },
      });

      q(".craft-note").forEach((note, i) => {
        const at = 0.52 + i * 0.09;
        tl.from(note.querySelector(".craft-note__dot"), { scale: 0, duration: 0.03, ease: "back.out(3)" }, at)
          .from(note.querySelector(".craft-note__line"), { scale: 0, duration: 0.07 }, at + 0.02)
          .from(note.querySelectorAll(".craft-note__text > *"), { yPercent: 110, opacity: 0, duration: 0.06, stagger: 0.015 }, at + 0.06);
      });
      tl.to({}, { duration: 0.08 });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="tecnica" ref={sectionRef} className="craft" data-tone="light">
      <div className="craft__sticky">
        <div className="craft__head">
          <h2 className="craft__title">
            <span className="craft__mask"><span className="craft__reveal">Técnica</span></span>
            <span className="craft__mask"><span className="craft__reveal">de master,</span></span>
            <span className="craft__mask"><span className="craft__reveal craft__soft">olho a olho.</span></span>
          </h2>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="craft__macro" src={CRAFT.macro} alt="Detalhe da extensão de cílios" width={1400} height={1400} loading="lazy" />

        <div className="craft__product">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CRAFT.front} alt="Extensão de cílios volume brasileiro, vista de frente" width={1400} height={1400} loading="lazy" />
          {CRAFT.notes.map((n) => (
            <div
              key={n.id}
              className="craft-note"
              data-side={n.side}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <span className="craft-note__dot" />
              <span className="craft-note__line" />
              <span className="craft-note__text">
                <strong>{n.value}</strong>
                <span>{n.label}</span>
              </span>
            </div>
          ))}
        </div>

        <p className="craft__name">
          Volume brasileiro <span>— desenhado para o seu olhar.</span>
        </p>
      </div>
    </section>
  );
}
