import type { RandomSource } from "@/shared/math/seeded-random";
import type { Viewport } from "@/shared/three/frame-context";

const MINIMUM_ALPHA = 90;

/** Espalha pontos sobre um desenho. As posições vão de -1 a 1, com a largura na proporção da tela. */
export function sampleDrawing(
  paint: (context: CanvasRenderingContext2D) => void,
  { width, height, aspect }: Viewport,
  count: number,
  random: RandomSource,
): Float32Array {
  const scale = Math.min(1600 / width, 1100 / height) * (aspect > 3 ? 0.7 : 1);
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("O navegador não abriu o desenho em 2D.");
  context.scale(scale, scale);
  paint(context);

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const paintedPixels: number[] = [];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > MINIMUM_ALPHA) paintedPixels.push((i - 3) / 4);
  }

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const pixel = paintedPixels[Math.floor(random() * paintedPixels.length)] ?? 0;
    const column = (pixel % canvas.width) + random();
    const row = Math.floor(pixel / canvas.width) + random();
    positions[i * 3] = ((column / canvas.width) * 2 - 1) * aspect;
    positions[i * 3 + 1] = 1 - (row / canvas.height) * 2;
  }
  return positions;
}
