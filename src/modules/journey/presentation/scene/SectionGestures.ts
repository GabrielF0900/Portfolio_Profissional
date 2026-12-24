const SWIPE_DISTANCE = 50;
/** Rolagens menores que isto são o embalo do gesto anterior. */
const WHEEL_DISTANCE = 12;
const WHEEL_INTERVAL = 2000;

export interface SectionGesturesOptions {
  /** Área que recebe os gestos, com os textos por cima da cena incluídos. */
  surface: HTMLElement;
  canStep: () => boolean;
  onStep: (direction: 1 | -1) => void;
}

/** Rolar ou deslizar passa para outra parada da seção. Devolve a função que desliga os gestos. */
export function connectSectionGestures(options: SectionGesturesOptions): () => void {
  const { surface, canStep, onStep } = options;
  const listeners = new AbortController();
  const { signal } = listeners;
  let swipeOrigin: { x: number; y: number } | null = null;
  let lastWheelStep = -Infinity;

  const handleWheel = ({ deltaY, timeStamp }: WheelEvent) => {
    const isInertia = timeStamp - lastWheelStep < WHEEL_INTERVAL;
    if (Math.abs(deltaY) < WHEEL_DISTANCE || isInertia || !canStep()) return;
    lastWheelStep = timeStamp;
    onStep(deltaY > 0 ? 1 : -1);
  };

  const handlePointerUp = ({ clientX, clientY }: PointerEvent) => {
    if (!swipeOrigin) return;
    const deltaX = clientX - swipeOrigin.x;
    const deltaY = clientY - swipeOrigin.y;
    swipeOrigin = null;
    const distance = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
    if (Math.abs(distance) > SWIPE_DISTANCE && canStep()) onStep(distance < 0 ? 1 : -1);
  };

  surface.addEventListener("wheel", handleWheel, { signal, passive: true });
  surface.addEventListener(
    "pointerdown",
    ({ clientX: x, clientY: y }) => {
      swipeOrigin = { x, y };
    },
    { signal },
  );
  window.addEventListener("pointerup", handlePointerUp, { signal });
  window.addEventListener(
    "pointercancel",
    () => {
      swipeOrigin = null;
    },
    { signal },
  );

  return () => listeners.abort();
}
