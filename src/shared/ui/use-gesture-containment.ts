import { useEffect, type RefObject } from "react";

/** Arrastar ou rolar dentro deste elemento não move a cena nem troca de parada. */
export function useGestureContainment(ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const keepInside = (event: Event) => event.stopPropagation();
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    element.addEventListener("wheel", keepInside, options);
    element.addEventListener("pointerdown", keepInside, options);
    return () => listeners.abort();
  }, [ref]);
}
