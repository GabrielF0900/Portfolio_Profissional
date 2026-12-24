import type { BufferGeometry } from "three";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { createGeometry } from "@/shared/three/create-geometry";

const SAMPLE_WIDTH = 230;
const MAXIMUM_ATTEMPTS_PER_PARTICLE = 12;
const MINIMUM_OPACITY = 120;

function readPixels(photo: HTMLImageElement, width: number, height: number): Uint8ClampedArray {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(photo, 0, 0, width, height);
  return context.getImageData(0, 0, width, height).data;
}

/** Sorteia partículas sobre a foto. As áreas claras recebem mais, e cada uma guarda a cor do ponto. */
export function samplePortrait(
  photo: HTMLImageElement,
  size: { width: number; height: number },
  particleCount: number,
): BufferGeometry {
  const columns = SAMPLE_WIDTH;
  const rows = Math.round((columns * photo.height) / photo.width);
  const pixels = readPixels(photo, columns, rows);
  const random = createSeededRandom(33);
  const positions: number[] = [];
  const colors: number[] = [];
  const randoms: number[] = [];

  const maximumAttempts = particleCount * MAXIMUM_ATTEMPTS_PER_PARTICLE;
  for (let i = 0; i < maximumAttempts && positions.length < particleCount * 3; i++) {
    const column = Math.floor(random() * columns);
    const row = Math.floor(random() * rows);
    const pixel = (row * columns + column) * 4;
    if (pixels[pixel + 3] < MINIMUM_OPACITY) continue;
    const color = [pixels[pixel] / 255, pixels[pixel + 1] / 255, pixels[pixel + 2] / 255];
    const brightness = (color[0] + color[1] + color[2]) / 3;
    if (random() > 0.28 + brightness * 2.2) continue;

    positions.push(
      ((column + random()) / columns - 0.5) * size.width,
      (1 - (row + random()) / rows) * size.height,
      (brightness - 0.3) * 0.35,
    );
    colors.push(...color);
    randoms.push(random(), random(), random(), 1 - row / rows);
  }

  return createGeometry({
    position: [positions, 3],
    aColor: [colors, 3],
    aRandom: [randoms, 4],
  });
}
