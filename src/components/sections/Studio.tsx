"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { STUDIO_SHOTS } from "@/lib/data";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * "Studio" — editorial assimétrico. Cada foto abre por uma cortina ao
 * entrar na tela e flutua numa velocidade própria; o título se acende
 * palavra a palavra conforme o scroll passa por ele.
 */
export function Studio() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);

      gsap.fromTo(
        q(".streets__lead .w"),
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: q(".streets__lead")[0], start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );

      q(".streets__shot").forEach((shot) => {
        const speed = Number(shot.dataset.speed ?? 0);
        const frame = shot.querySelector(".streets__frame");
        const img = shot.querySelector("img");

        gsap.fromTo(
          frame,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "expo.inOut",
            scrollTrigger: { trigger: shot, start: "top 88%", once: true },
          },
        );
        gsap.fromTo(img, { scale: 1.35 }, { scale: 1.08, duration: 1.8, ease: "expo.out", scrollTrigger: { trigger: shot, start: "top 88%", once: true } });

        gsap.to(shot, {
          yPercent: speed * 100,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const lead = "Maca confortável, cafezinho na mão e tempo só para você. Cuidar da aparência também é prosperidade.";

  return (
    <section id="studio" ref={sectionRef} className="streets" data-tone="dark">
      <h2 className="streets__title">
        Seu momento.
        <br />
        <em>Seu studio.</em>
      </h2>

      <p className="streets__lead">
        {lead.split(" ").map((word, i) => (
          <span key={i} className="w">
            {word}{" "}
          </span>
        ))}
      </p>

      <div className="streets__grid">
        {STUDIO_SHOTS.map((s, i) => (
          <figure key={s.src} className={`streets__shot streets__shot--${i + 1}`} data-speed={s.speed}>
            <div className="streets__frame">
              <Image src={s.src} alt={s.caption} width={1130} height={700} sizes="(max-width: 900px) 90vw, 40vw" />
            </div>
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
