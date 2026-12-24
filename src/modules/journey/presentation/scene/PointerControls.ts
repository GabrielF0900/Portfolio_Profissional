import type { OrbitCamera } from "./OrbitCamera";

const SWIPE_DISTANCE = 50;
const SCROLL_DISTANCE = 60;
const ZOOM_PER_WHEEL_PIXEL = 0.0008;

export interface PointerControlsOptions {
  canvas: HTMLCanvasElement;
  orbitCamera: OrbitCamera;
  /** Deslizar para cima ou rolar a página segue para a próxima cena. */
  onAdvance: () => void;
  canAdvance: () => boolean;
}

/** Mouse, toque e roda do mouse sobre a cena. Devolve a função que desliga os controles. */
export function connectPointerControls(options: PointerControlsOptions): () => void {
  const { canvas, orbitCamera, onAdvance, canAdvance } = options;
  const listeners = new AbortController();
  const { signal } = listeners;
  let dragOrigin: { x: number; y: number; startY: number } | null = null;
  let scrolled = 0;

  const handlePointerDown = (event: PointerEvent) => {
    dragOrigin = { x: event.clientX, y: event.clientY, startY: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    orbitCamera.startDrag();
  };

  const handlePointerMove = (event: PointerEvent) => {
    orbitCamera.movePointer(
      (event.clientX / window.innerWidth) * 2 - 1,
      1 - (event.clientY / window.innerHeight) * 2,
    );
    if (!dragOrigin) return;
    orbitCamera.drag(event.clientX - dragOrigin.x, event.clientY - dragOrigin.y);
    dragOrigin.x = event.clientX;
    dragOrigin.y = event.clientY;
  };

  const handlePointerEnd = (event: PointerEvent) => {
    if (dragOrigin && canAdvance() && dragOrigin.startY - event.clientY > SWIPE_DISTANCE) {
      onAdvance();
    }
    dragOrigin = null;
    orbitCamera.endDrag();
  };

  const handleWheel = (event: WheelEvent) => {
    orbitCamera.zoom(event.deltaY * ZOOM_PER_WHEEL_PIXEL);
    if (!canAdvance()) return;
    scrolled += event.deltaY;
    if (scrolled <= SCROLL_DISTANCE) return;
    scrolled = 0;
    onAdvance();
  };

  canvas.addEventListener("pointerdown", handlePointerDown, { signal });
  canvas.addEventListener("wheel", handleWheel, { signal, passive: true });
  window.addEventListener("pointermove", handlePointerMove, { signal });
  window.addEventListener("pointerup", handlePointerEnd, { signal });
  window.addEventListener("pointercancel", handlePointerEnd, { signal });

  return () => listeners.abort();
}
