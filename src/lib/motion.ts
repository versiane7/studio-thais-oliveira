/** Utilitários de movimento compartilhados pelas animações. */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Curva S (derivada zero nas pontas). */
export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Normaliza `p` dentro da janela [a, b], com clamp nas bordas. */
export function progressWindow(p: number, a: number, b: number): number {
  if (p <= a) return 0;
  if (p >= b) return 1;
  return (p - a) / (b - a);
}

/**
 * Quebra um texto em caracteres, cada um dentro de uma máscara, para animar
 * letra a letra sem depender de plugin. Devolve os spans internos.
 */
export function splitChars(el: HTMLElement, text: string): HTMLSpanElement[] {
  el.replaceChildren();
  el.setAttribute("aria-label", text);
  const chars: HTMLSpanElement[] = [];
  for (const ch of text) {
    const mask = document.createElement("span");
    mask.className = "char-mask";
    mask.setAttribute("aria-hidden", "true");
    const inner = document.createElement("span");
    inner.className = "char";
    inner.textContent = ch === " " ? " " : ch;
    mask.appendChild(inner);
    el.appendChild(mask);
    chars.push(inner);
  }
  return chars;
}

/** Resolve quando a imagem já pode ser pintada sem piscar. */
export function imageReady(img: HTMLImageElement): Promise<void> {
  if (typeof img.decode === "function") return img.decode().catch(() => undefined);
  if (img.complete) return Promise.resolve();
  return new Promise((r) => img.addEventListener("load", () => r(), { once: true }));
}
