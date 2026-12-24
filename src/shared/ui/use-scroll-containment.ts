import { useEffect, type RefObject } from "react";

/** Rolar ou deslizar dentro de uma lista não muda de parada, a não ser que ela caiba inteira. */
export function useScrollContainment(ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const keepInside = (event: Event) => {
      if (element.scrollHeight > element.clientHeight + 4) event.stopPropagation();
    };
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    element.addEventListener("wheel", keepInside, options);
    element.addEventListener("pointerdown", keepInside, options);
    return () => listeners.abort();
  }, [ref]);
}
