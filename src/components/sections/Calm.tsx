"use client";

import { useEffect, useRef } from "react";

import { useStage } from "@/components/providers/StageProvider";
import { HERO_SLIDES } from "@/lib/data";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion, progressWindow, smoothstep } from "@/lib/motion";

/**
 * "Calma" — o atendimento explicado sem palavras.
 *
 * Três ondas atravessam a tela atrás do espelho: a correria do dia (cinza),
 * o cuidado do studio (dourado) e você (branco), a soma das duas. Conforme o
 * scroll avança, o cuidado ganha força e a linha branca se achata até virar uma reta.
 * A palavra "Correria." treme com a mesma amplitude e se acalma em "Calma."
 */
export function Calm() {
  const { silenceSectionRef, silenceProductRef } = useStage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noiseWordRef = useRef<HTMLSpanElement>(null);
  const quietWordRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const legendRef = useRef<HTMLUListElement>(null);
  const ancRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = silenceSectionRef.current;
    const canvas = canvasRef.current;
    const noiseWord = noiseWordRef.current;
    const quietWord = quietWordRef.current;
    const product = silenceProductRef.current;
    if (!section || !canvas || !noiseWord || !quietWord || !product) return;

    const reduced = prefersReducedMotion();
    const c = canvas.getContext("2d");
    if (!c) return;

    /* Letras de "Correria." viram spans para tremer cada uma a seu tempo. */
    const letters = Array.from(noiseWord.textContent ?? "").map((ch) => {
      const s = document.createElement("span");
      s.textContent = ch;
      return s;
    });
    noiseWord.replaceChildren(...letters);

    let cancel = reduced ? 1 : 0; // 0 = correria, 1 = calma total
    let w = 0;
    let h = 0;
    let dpr = 1;
    let visible = false;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    /* Ruído "orgânico": soma de senoides incomensuráveis. */
    const noise = (x: number, t: number) =>
      Math.sin(x * 0.011 + t * 2.1) * 0.5 +
      Math.sin(x * 0.027 - t * 3.3) * 0.28 +
      Math.sin(x * 0.061 + t * 5.7) * 0.16 +
      Math.sin(x * 0.13 - t * 8.9) * 0.08;

    const accent = getComputedStyle(section).getPropertyValue("--brand").trim() || "#d2a24c";

    const line = (fn: (x: number) => number, color: string, width: number, mid: number) => {
      c.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = mid + fn(x);
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };

    const draw = (time: number) => {
      if (!visible) return;
      const t = reduced ? 0 : time;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      const mid = h * 0.56;
      const amp = Math.min(h * 0.16, 150);
      /* Envelope: as ondas morrem nas bordas da tela. */
      const env = (x: number) => Math.sin(Math.PI * (x / w)) ** 1.4;
      const k = smoothstep(cancel);

      c.lineCap = "round";
      c.lineJoin = "round";
      line((x) => noise(x, t) * amp * env(x), "rgba(255,255,255,0.22)", 1, mid);
      if (k > 0.01) line((x) => -noise(x, t) * amp * env(x) * k, accent, 1.5, mid);
      line((x) => noise(x, t) * amp * env(x) * (1 - k), "#ffffff", 2.5, mid);

      /* A palavra treme com a amplitude que sobra. */
      const jitter = (1 - k) * 9;
      letters.forEach((l, i) => {
        const dy = noise(i * 80, t * 1.3) * jitter;
        const dx = noise(i * 50 + 300, t * 1.1) * jitter * 0.4;
        l.style.transform = `translate(${dx}px, ${dy}px)`;
      });
    };
    gsap.ticker.add(draw);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          if (visible) draw(gsap.ticker.time);
        },
      });

      if (reduced) return;

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          cancel = progressWindow(p, 0.08, 0.72);
          const swap = smoothstep(progressWindow(p, 0.5, 0.72));
          noiseWord.style.opacity = String(1 - swap);
          noiseWord.style.filter = `blur(${swap * 12}px)`;
          quietWord.style.opacity = String(swap);
          quietWord.style.filter = `blur(${(1 - swap) * 12}px)`;
          quietWord.style.transform = `translateY(${(1 - swap) * 30}px)`;
          ancRef.current?.classList.toggle("is-on", p > 0.08);
        },
      });

      gsap
        .timeline({ scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.8 } })
        .fromTo(product, { scale: 1, rotation: 0 }, { scale: 1.12, rotation: -4, ease: "none" }, 0)
        .from(captionRef.current, { y: 40, opacity: 0, ease: "power2.out", duration: 0.2 }, 0.55)
        .from(legendRef.current?.children ?? [], { x: -20, opacity: 0, stagger: 0.04, duration: 0.15 }, 0.05);
    }, section);

    return () => {
      gsap.ticker.remove(draw);
      window.removeEventListener("resize", resize);
      ctx.revert();
    };
  }, [silenceSectionRef, silenceProductRef]);

  const s = HERO_SLIDES[0];

  return (
    <section id="calma" ref={silenceSectionRef} className="silence" data-tone="dark">
      <div className="silence__sticky">
        <canvas ref={canvasRef} className="silence__wave" aria-hidden="true" />

        <h2 className="silence__title">
          <span ref={noiseWordRef} className="silence__word silence__word--noise">
            Correria.
          </span>
          <span ref={quietWordRef} className="silence__word silence__word--quiet">
            Calma.
          </span>
        </h2>

        <div className="silence__slot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={silenceProductRef}
            className="silence__product"
            src={s.img}
            alt={`Cliente do studio, ${s.model}`}
            width={1400}
            height={1400}
            loading="eager"
            draggable={false}
          />
        </div>

        <ul ref={legendRef} className="silence__legend" aria-hidden="true">
          <li><i className="is-noise" />A correria do dia</li>
          <li><i className="is-anti" />O cuidado do studio</li>
          <li><i className="is-you" />Você</li>
        </ul>

        <p ref={captionRef} className="silence__caption">
          Deite, feche os olhos e deixe o dia lá fora. Enquanto você descansa, cada fio vai para o
          lugar certo. Você só levanta para se ver no espelho.
        </p>

        <span ref={ancRef} className="silence__anc" aria-hidden="true">
          <span className="silence__switch" />
          Seu momento
        </span>
      </div>
    </section>
  );
}
