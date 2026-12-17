"use client";

import { useEffect } from "react";

import type { StageRefs } from "@/components/providers/StageProvider";
import { ScrollTrigger } from "@/lib/gsap";
import { clamp, prefersReducedMotion, progressWindow, smoothstep } from "@/lib/motion";

const HANDOFF_ID = "hero-silence-handoff";

/** Frações do progresso onde o voo muda de comportamento. */
const FLY_START = 0.01;
const UNCLAMP_START = 0.72;
const SNAP_START = 0.84;
const SNAP_END = 0.995;

/**
 * Handoff Hero → Calma.
 *
 * Enquanto a página rola, o espelho do hero sai da órbita e desce numa curva
 * até o palco da seção "Calma". Quem voa é um clone `position: fixed`: o
 * original some no primeiro instante e o destino só acende quando o clone
 * pousa — nunca existem dois espelhos visíveis ao mesmo tempo.
 *
 * No meio do trajeto o clone fica preso à viewport; perto do fim volta à
 * trajetória real e interpola até o retângulo exato do destino, sem salto.
 * Durante o voo ele inclina numa "corcova" de rotação e pousa reto.
 */
export function useHeroHandoff(refs: StageRefs) {
  useEffect(() => {
    const { heroSectionRef, heroProductRef, silenceSectionRef, silenceProductRef } = refs;
    const hero = heroSectionRef.current;
    const heroImg = heroProductRef.current;
    const silence = silenceSectionRef.current;
    const slotImg = silenceProductRef.current;

    const mq = window.matchMedia("(min-width: 900px)");
    if (prefersReducedMotion() || !mq.matches || !hero || !heroImg || !silence || !slotImg) return;

    /* O original esconde o invólucro (não a <img>), para não brigar com a
       troca de cor, que anima a própria imagem. */
    const heroHide = heroImg.closest<HTMLElement>(".hero__float") ?? heroImg;

    document.documentElement.dataset.handoff = "1";

    const fly = document.createElement("img");
    fly.className = "handoff-fly";
    fly.alt = "";
    fly.decoding = "async";
    fly.setAttribute("aria-hidden", "true");
    document.body.appendChild(fly);

    function apply(self: ScrollTrigger) {
      const p = self.progress;
      const rF = heroImg!.getBoundingClientRect();
      const rB = slotImg!.getBoundingClientRect();

      if (rF.width < 4 || rB.width < 4) {
        fly.style.opacity = "0";
        heroHide.style.removeProperty("opacity");
        slotImg!.style.opacity = "0";
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const cxF = rF.left + rF.width / 2;
      const cyF = rF.top + rF.height / 2;
      const cxB = rB.left + rB.width / 2;
      const cyB = rB.top + rB.height / 2;

      /* Linear em p: um smoothstep aqui travaria o início do voo. */
      const t = p;

      /* Curva quadrática que puxa o espelho para a direita antes de centralizar. */
      const cxMid = vw * 0.66;
      const cyMid = (cyF + cyB) * 0.5;
      const cxU = (1 - t) * (1 - t) * cxF + 2 * (1 - t) * t * cxMid + t * t * cxB;
      const cyU = (1 - t) * (1 - t) * cyF + 2 * (1 - t) * t * cyMid + t * t * cyB;

      const w = rF.width + (rB.width - rF.width) * t;
      const h = rF.height + (rB.height - rF.height) * t;

      const padTop = 80;
      const pad = 24;
      const cxC = clamp(cxU, w / 2 + pad, Math.max(w / 2 + pad, vw - w / 2 - pad));
      const cyC = clamp(cyU, h / 2 + padTop, Math.max(h / 2 + padTop, vh - h / 2 - pad));

      const uFree = smoothstep(progressWindow(p, UNCLAMP_START, 1));
      let cx = cxC + (cxU - cxC) * uFree;
      let cy = cyC + (cyU - cyC) * uFree;
      let fw = w;
      let fh = h;

      if (p >= SNAP_START) {
        const e = smoothstep(progressWindow(p, SNAP_START, SNAP_END));
        cx += (cxB - cx) * e;
        cy += (cyB - cy) * e;
        fw += (rB.width - fw) * e;
        fh += (rB.height - fh) * e;
      }
      if (p >= SNAP_END) {
        cx = cxB;
        cy = cyB;
        fw = rB.width;
        fh = rB.height;
      }

      /* Corcova de rotação: inclina no meio do voo e pousa reto. */
      const rotate = -14 * Math.sin(Math.PI * clamp(p, 0, 1));

      const src = heroImg!.currentSrc || heroImg!.src;
      if (src && fly.src !== src) fly.src = src;

      fly.style.width = `${fw}px`;
      fly.style.height = `${fh}px`;
      fly.style.transform = `translate3d(${cx - fw / 2}px, ${cy - fh / 2}px, 0) rotate(${rotate}deg)`;

      const done = p >= SNAP_END;
      const on = p >= FLY_START && !done;
      fly.style.opacity = on ? "1" : "0";
      fly.style.visibility = on ? "visible" : "hidden";

      if (p >= FLY_START) heroHide.style.opacity = "0";
      else heroHide.style.removeProperty("opacity");

      slotImg!.style.opacity = done ? "1" : "0";
    }

    const trigger = ScrollTrigger.create({
      id: HANDOFF_ID,
      trigger: hero,
      start: "top top",
      endTrigger: silence,
      end: "top top",
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: apply,
      onLeave: () => {
        fly.style.opacity = "0";
        fly.style.visibility = "hidden";
        slotImg.style.opacity = "1";
        heroHide.style.opacity = "0";
      },
      onLeaveBack: () => {
        fly.style.opacity = "0";
        slotImg.style.opacity = "0";
        heroHide.style.removeProperty("opacity");
      },
    });

    const raf = requestAnimationFrame(() => {
      const st = ScrollTrigger.getById(HANDOFF_ID);
      if (st) apply(st);
    });

    return () => {
      cancelAnimationFrame(raf);
      trigger.kill();
      fly.remove();
      delete document.documentElement.dataset.handoff;
      heroHide.style.removeProperty("opacity");
      slotImg.style.removeProperty("opacity");
    };
  }, [refs]);
}
