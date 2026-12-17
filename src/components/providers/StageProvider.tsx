"use client";

import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from "react";

/**
 * Refs partilhadas entre o hero e a seção "Calma".
 *
 * O handoff faz o espelho do hero voar até o palco da seção seguinte durante o
 * scroll, então as duas pontas precisam se enxergar. Como o GSAP mexe direto
 * no DOM, isso vive em refs imperativas — nada re-renderiza no meio do voo.
 */
export interface StageRefs {
  heroSectionRef: RefObject<HTMLElement | null>;
  heroProductRef: RefObject<HTMLImageElement | null>;
  silenceSectionRef: RefObject<HTMLElement | null>;
  silenceProductRef: RefObject<HTMLImageElement | null>;
}

const StageContext = createContext<StageRefs | null>(null);

export function StageProvider({ children }: { children: ReactNode }) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroProductRef = useRef<HTMLImageElement | null>(null);
  const silenceSectionRef = useRef<HTMLElement | null>(null);
  const silenceProductRef = useRef<HTMLImageElement | null>(null);

  const value = useMemo<StageRefs>(
    () => ({ heroSectionRef, heroProductRef, silenceSectionRef, silenceProductRef }),
    [],
  );

  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

export function useStage(): StageRefs {
  const ctx = useContext(StageContext);
  if (!ctx) throw new Error("useStage precisa estar dentro de <StageProvider>.");
  return ctx;
}
