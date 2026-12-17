"use client";

import { useStage } from "@/components/providers/StageProvider";
import { useHeroHandoff } from "@/hooks/useHeroHandoff";

/** Monta o handoff depois que hero e "Calma" já estão no DOM. */
export function HandoffController() {
  useHeroHandoff(useStage());
  return null;
}
