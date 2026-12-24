import { CanvasTexture } from "three";
import { clamp, lerp, smoothStep } from "@/shared/math/interpolation";
import { createSeededRandom } from "@/shared/math/seeded-random";

const SIZE = 192;
const GRID = 33;
const OCTAVES = 5;

function createFractalNoise(): (x: number, y: number) => number {
  const random = createSeededRandom(8);
  const grid = Array.from({ length: GRID * GRID }, random);
  const wrap = (index: number) => ((index % GRID) + GRID) % GRID;
  const valueAt = (column: number, row: number) => grid[wrap(row) * GRID + wrap(column)];

  const noise = (x: number, y: number) => {
    const column = Math.floor(x);
    const row = Math.floor(y);
    const progressX = smoothStep(x - column);
    return lerp(
      lerp(valueAt(column, row), valueAt(column + 1, row), progressX),
      lerp(valueAt(column, row + 1), valueAt(column + 1, row + 1), progressX),
      smoothStep(y - row),
    );
  };

  return (x, y) => {
    let sum = 0;
    let weight = 0.5;
    for (let octave = 0; octave < OCTAVES; octave++) {
      sum += weight * noise(x, y);
      x = x * 2.03 + 5.1;
      y = y * 2.03 + 1.7;
      weight *= 0.5;
    }
    return sum;
  };
}

/** Tufo de nuvem com borda irregular. O brilho guarda o relevo e a opacidade, o contorno. */
export function createCloudPuffTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(SIZE, SIZE);
  const noise = createFractalNoise();

  for (let row = 0; row < SIZE; row++) {
    for (let column = 0; column < SIZE; column++) {
      const x = ((column + 0.5) / SIZE) * 2 - 1;
      const y = ((row + 0.5) / SIZE) * 2 - 1;
      const relief = noise(x * 2.4 + 7, y * 2.4 + 3);
      const distance = Math.hypot(x, y);
      const outline = smoothStep((1 - (distance + (relief - 0.5) * 0.72) * 1.12) / 0.46);
      const shade = clamp((relief - 0.2) * 1.5) * 255;
      const opacity = outline * clamp((1 - distance) * 5) * 255;
      image.data.set([shade, shade, shade, opacity], (row * SIZE + column) * 4);
    }
  }
  context.putImageData(image, 0, 0);

  const texture = new CanvasTexture(canvas);
  texture.premultiplyAlpha = false;
  return texture;
}
