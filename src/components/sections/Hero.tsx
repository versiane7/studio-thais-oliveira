"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { useStage } from "@/components/providers/StageProvider";
import { HERO_SLIDES, SITE, type HeroTheme } from "@/lib/data";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { imageReady, prefersReducedMotion, splitChars } from "@/lib/motion";

const AUTOPLAY = 7;
const first = HERO_SLIDES[0];

function themeVars(t: HeroTheme): Record<string, string> {
  return {
    "--glow": t.glow,
    "--mid": t.mid,
    "--edge": t.edge,
    "--accent": t.accent,
    "--on-accent": t.onAccent,
  };
}

/**
 * Hero em palco: o espelho no centro sobre uma órbita, título à esquerda,
 * próximos efeitos à direita. Na troca de efeito, a cor nova
 * se expande em círculo a partir do espelho, com anéis saindo do
 * mesmo ponto, enquanto o espelho gira para fora e o próximo entra do lado
 * oposto.
 */
export function Hero() {
  const { heroSectionRef, heroProductRef, silenceProductRef } = useStage();
  const [active, setActive] = useState(0);

  const activeRef = useRef(0);
  const busy = useRef(false);
  const goRef = useRef<(next: number, dir?: 1 | -1) => void>(() => {});

  const wipeRef = useRef<HTMLDivElement>(null);
  const wavesRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const colorRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const priceRef = useRef<HTMLSpanElement>(null);
  const specsRef = useRef<HTMLDListElement>(null);
  const filmRef = useRef<HTMLImageElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<SVGEllipseElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = heroSectionRef.current;
    const img = heroProductRef.current;
    const wipe = wipeRef.current;
    const waves = wavesRef.current;
    const word = wordRef.current;
    const line1 = line1Ref.current;
    const line2 = line2Ref.current;
    const tilt = tiltRef.current;
    const orbit = orbitRef.current;
    const progress = progressRef.current;
    if (!section || !img || !wipe || !waves || !word || !line1 || !line2 || !tilt || !orbit || !progress) return;

    const reduced = prefersReducedMotion();

    /* Pré-carrega todos os efeitos para a troca nunca piscar. */
    HERO_SLIDES.forEach((s) => {
      const pre = new Image();
      pre.src = s.img;
      pre.decode?.().catch(() => {});
    });

    const ctx = gsap.context(() => {
      let chars1 = splitChars(line1, first.title[0]);
      let chars2 = splitChars(line2, first.title[1]);
      let wordChars = splitChars(word, first.word);
      const orbitLen = orbit.getTotalLength();
      gsap.set(orbit, { strokeDasharray: orbitLen, strokeDashoffset: 0 });

      /* ---------- Entrada ---------- */
      if (!reduced) {
        const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
        intro
          .from(section.querySelector(".hero__bg"), { opacity: 0, duration: 1.6, ease: "power2.out" }, 0)
          .from(wordChars, { yPercent: 100, opacity: 0, duration: 1.6, stagger: 0.05 }, 0.2)
          .from(orbit, { strokeDashoffset: orbitLen, duration: 1.8, ease: "power3.inOut" }, 0.2)
          .from(img, { y: 160, scale: 0.86, rotation: -10, opacity: 0, filter: "blur(18px)", duration: 1.8 }, 0.35)
          .from([...chars1, ...chars2], { yPercent: 110, duration: 1.2, stagger: 0.035 }, 0.55)
          .from(
            section.querySelectorAll(".hero__desc, .hero__buy, .hero__thumbs, .hero__film, .hero__nav, .hero__specs, .hero__vertical, .hero__color"),
            { y: 24, opacity: 0, duration: 1.1, stagger: 0.06 },
            0.8,
          );
      }

      /* ---------- Tilt do espelho com o mouse ---------- */
      const rotY = gsap.quickTo(tilt, "rotationY", { duration: 1.1, ease: "power3.out" });
      const rotX = gsap.quickTo(tilt, "rotationX", { duration: 1.1, ease: "power3.out" });
      const shiftX = gsap.quickTo(tilt, "x", { duration: 1.4, ease: "power3.out" });
      const wordX = gsap.quickTo(word, "x", { duration: 1.8, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        if (reduced || e.pointerType !== "mouse") return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        rotY(nx * 16);
        rotX(-ny * 10);
        shiftX(nx * 18);
        wordX(nx * -40);
      };
      section.addEventListener("pointermove", onMove);

      /* ---------- Autoplay com barra de progresso ---------- */
      const auto = gsap.fromTo(
        progress,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: AUTOPLAY,
          ease: "none",
          paused: reduced,
          onComplete: () => goRef.current((activeRef.current + 1) % HERO_SLIDES.length, 1),
        },
      );
      /* Só roda com o hero parado no topo: no scroll o espelho já está voando. */
      const visibility = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=80",
        onToggle: (self) => {
          if (reduced) return;
          if (self.isActive && !busy.current) auto.resume();
          else auto.pause();
        },
      });

      /* ---------- Troca de efeito ---------- */
      goRef.current = (next, dir = 1) => {
        if (busy.current || next === activeRef.current || window.scrollY > 80) return;
        busy.current = true;
        auto.pause();
        const s = HERO_SLIDES[next];

        const sRect = section.getBoundingClientRect();
        const pRect = img.getBoundingClientRect();
        const cx = pRect.left + pRect.width / 2 - sRect.left;
        const cy = pRect.top + pRect.height * 0.55 - sRect.top;
        const radius = Math.hypot(Math.max(cx, sRect.width - cx), Math.max(cy, sRect.height - cy)) + 40;

        Object.entries(themeVars(s.theme)).forEach(([k, v]) => wipe.style.setProperty(k, v));
        waves.style.setProperty("--wave", s.theme.accent);
        waves.style.left = `${cx}px`;
        waves.style.top = `${cy}px`;

        const prevChars = [...chars1, ...chars2];
        const swapAt = reduced ? 0 : 0.62;

        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          onComplete: () => {
            busy.current = false;
            auto.restart();
            if (!visibility.isActive || reduced) auto.pause();
          },
        });

        if (!reduced) {
          tl.to(img, { xPercent: -dir * 34, rotation: -dir * 16, scale: 0.8, opacity: 0, filter: "blur(14px)", duration: 0.62, ease: "power3.in" }, 0)
            .to(prevChars, { yPercent: -110, duration: 0.5, stagger: 0.018, ease: "power3.in" }, 0)
            .to(wordChars, { yPercent: -60, opacity: 0, duration: 0.5, stagger: { each: 0.03, from: "end" }, ease: "power2.in" }, 0)
            .to([descRef.current, priceRef.current, colorRef.current, specsRef.current, filmRef.current], { y: -14, opacity: 0, duration: 0.36, stagger: 0.03, ease: "power2.in" }, 0.05)
            .to(orbit, { strokeDashoffset: -orbitLen, duration: 0.7, ease: "power2.in" }, 0)
            .fromTo(wipe, { clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${radius}px at ${cx}px ${cy}px)`, duration: 1.25, ease: "expo.inOut" }, 0.18)
            .fromTo(waves.children, { scale: 0.15, opacity: 0.9 }, { scale: 3.4, opacity: 0, duration: 1.7, stagger: 0.16, ease: "power2.out" }, 0.3)
            .to(section, { "--accent": s.theme.accent, "--on-accent": s.theme.onAccent, duration: 0.8, ease: "power2.inOut" }, 0.4)
            .set(section, { "--glow": s.theme.glow, "--mid": s.theme.mid, "--edge": s.theme.edge }, 1.43)
            .set(wipe, { clipPath: "circle(0px at 50% 50%)" }, 1.44);
        } else {
          Object.entries(themeVars(s.theme)).forEach(([k, v]) => section.style.setProperty(k, v));
        }

        /* No ponto cego da troca, tudo é substituído de uma vez. */
        tl.add(() => {
          img.src = s.img;
          img.alt = `Cliente do studio, ${s.model}`;
          const slot = silenceProductRef.current;
          if (slot) {
            slot.src = s.img;
            slot.alt = img.alt;
          }
          chars1 = splitChars(line1, s.title[0]);
          chars2 = splitChars(line2, s.title[1]);
          wordChars = splitChars(word, s.word);
          if (descRef.current) descRef.current.textContent = s.description;
          if (priceRef.current) priceRef.current.textContent = s.highlight;
          if (colorRef.current) colorRef.current.textContent = s.model;
          if (filmRef.current) filmRef.current.src = s.life;
          specsRef.current?.querySelectorAll("dt").forEach((dt, i) => (dt.textContent = s.specs[i].value));
          specsRef.current?.querySelectorAll("dd").forEach((dd, i) => (dd.textContent = s.specs[i].label));
          activeRef.current = next;
          setActive(next);

          if (reduced) return;
          imageReady(img).then(() => {
            gsap.fromTo(
              img,
              { xPercent: dir * 40, rotation: dir * 18, scale: 1.1, opacity: 0, filter: "blur(16px)" },
              { xPercent: 0, rotation: 0, scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.35, ease: "expo.out" },
            );
          });
          gsap.fromTo([...chars1, ...chars2], { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.03, ease: "expo.out", delay: 0.05 });
          gsap.fromTo(wordChars, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, stagger: 0.04, ease: "expo.out", delay: 0.1 });
          gsap.fromTo(
            [descRef.current, priceRef.current, colorRef.current, specsRef.current, filmRef.current],
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, stagger: 0.05, ease: "power3.out", delay: 0.25 },
          );
          gsap.fromTo(orbit, { strokeDashoffset: orbitLen }, { strokeDashoffset: 0, duration: 1.4, ease: "power3.out", delay: 0.1 });
        }, swapAt);
      };

      /* ---------- Saída do hero no scroll ---------- */
      if (!reduced) {
        gsap.timeline({
          scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: 0.6 },
        })
          .to(copyRef.current, { y: -120, opacity: 0, ease: "none" }, 0)
          .to(chromeRef.current, { opacity: 0, ease: "none", duration: 0.5 }, 0)
          .to(word, { scale: 1.25, opacity: 0, ease: "none" }, 0)
          .to(section.querySelector(".hero__orbit"), { scaleX: 1.6, opacity: 0, ease: "none", duration: 0.6 }, 0);
      }

      return () => {
        section.removeEventListener("pointermove", onMove);
      };
    }, section);

    return () => ctx.revert();
  }, [heroSectionRef, heroProductRef, silenceProductRef]);

  const go = useCallback((next: number, dir: 1 | -1 = 1) => goRef.current(next, dir), []);
  const step = (d: 1 | -1) => go((activeRef.current + d + HERO_SLIDES.length) % HERO_SLIDES.length, d);

  /* Arrastar sobre o palco também troca de efeito. */
  const dragStart = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    dragStart.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStart.current === null) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  };

  const upcoming = [1, 2].map((o) => (active + o) % HERO_SLIDES.length);

  return (
    <section
      id="top"
      ref={heroSectionRef}
      className="hero"
      data-tone="dark"
      style={themeVars(first.theme) as CSSProperties}
      aria-roledescription="carrossel"
    >
      <div className="hero__bg" aria-hidden="true" />
      <div ref={wipeRef} className="hero__bg hero__bg--wipe" aria-hidden="true" />
      <div ref={wavesRef} className="hero__waves" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="hero__grain" aria-hidden="true" />

      <p ref={wordRef} className="hero__word" aria-hidden="true">
        {first.word}
      </p>

      <div className="hero__stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <svg className="hero__orbit" viewBox="0 0 800 140" aria-hidden="true" preserveAspectRatio="none">
          <ellipse ref={orbitRef} cx="400" cy="70" rx="396" ry="66" />
          <ellipse className="hero__orbit-inner" cx="400" cy="70" rx="300" ry="44" />
        </svg>
        <button type="button" className="hero__handle" onClick={() => step(1)} aria-label="Próximo efeito">
          <svg viewBox="0 0 24 12" aria-hidden="true"><path d="M7 2 3 6l4 4M17 2l4 4-4 4" /></svg>
        </button>
        <div className="hero__float">
          <div ref={tiltRef} className="hero__tilt">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={heroProductRef}
              className="hero__product"
              src={first.img}
              alt={`Cliente do studio, ${first.model}`}
              width={1400}
              height={1400}
              fetchPriority="high"
              draggable={false}
            />
          </div>
        </div>
      </div>

      <div ref={copyRef} className="hero__copy">
        <h1 className="hero__title">
          <span ref={line1Ref} className="hero__line">
            {first.title[0]}
          </span>
          <span ref={line2Ref} className="hero__line">
            {first.title[1]}
          </span>
        </h1>
        <p ref={descRef} className="hero__desc">
          {first.description}
        </p>
        <div className="hero__buy">
          <a className="btn-accent" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5 5.6 16a8 8 0 1 1 2.9 2.7z" /></svg>
            Agendar
          </a>
          <span ref={priceRef} className="hero__price">
            {first.highlight}
          </span>
          <span ref={colorRef} className="hero__color">
            {first.model}
          </span>
        </div>
      </div>

      <div ref={chromeRef} className="hero__chrome">
        <ul className="hero__thumbs" aria-label="Outros efeitos">
          {upcoming.map((i, n) => (
            <li key={HERO_SLIDES[i].key} className={n === 1 ? "is-peek" : undefined}>
              <button type="button" onClick={() => go(i, 1)} aria-label={`Ver ${HERO_SLIDES[i].model}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HERO_SLIDES[i].img} alt="" width={1400} height={1400} loading="lazy" />
                <span style={{ "--dot": HERO_SLIDES[i].theme.accent } as CSSProperties}>{HERO_SLIDES[i].model}</span>
              </button>
            </li>
          ))}
        </ul>

        <p className="hero__vertical" aria-hidden="true">
          ( Cílios & cursos )
        </p>

        <a className="hero__film" href="#studio" aria-label="Conhecer o studio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={filmRef} src={first.life} alt="" width={904} height={560} />
          <span className="hero__play" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" /></svg>
          </span>
        </a>

        <div className="hero__nav">
          <div className="hero__dots" aria-hidden="true" style={{ "--i": active } as CSSProperties}>
            {HERO_SLIDES.map((s, i) => (
              <span key={s.key} className={i === active ? "is-active" : undefined} />
            ))}
            <span ref={progressRef} className="hero__progress" />
          </div>
          <div className="hero__arrows">
            <button type="button" onClick={() => step(-1)} aria-label="Efeito anterior">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Próximo efeito">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </button>
          </div>
        </div>

        <dl ref={specsRef} className="hero__specs">
          {first.specs.map((sp) => (
            <div key={sp.label}>
              <dt>{sp.value}</dt>
              <dd>{sp.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
