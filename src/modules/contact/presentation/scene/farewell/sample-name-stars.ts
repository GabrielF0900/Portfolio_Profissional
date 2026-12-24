import { drawLettering, measureLettering } from "@/modules/opening/scene";
import type { RandomSource } from "@/shared/math/seeded-random";

export interface NameStars {
  /** x, y e z de cada estrela. A largura do nome vai de -0,5 a 0,5. */
  positions: number[];
  /** 1 nas estrelas da barra do meio do E, a marca do nome. */
  accents: number[];
}

const STROKE_WEIGHT = 0.12;
/** Parte da largura do desenho que as letras ocupam. */
const LETTERING_WIDTH = 0.96;
const VERTICAL_MARGIN = 0.9;
const MINIMUM_ALPHA = 130;

interface PaintedName {
  width: number;
  height: number;
  letters: Uint8ClampedArray;
  accent: Uint8ClampedArray;
}

function paintName(lines: readonly string[], width: number): PaintedName {
  const size = measureLettering(lines);
  const letterHeight = (width * LETTERING_WIDTH) / size.width;
  const height = Math.ceil(letterHeight * (size.height + VERTICAL_MARGIN));
  const letters = new Path2D();
  const accent = new Path2D();
  drawLettering(
    { lines, centerX: width / 2, centerY: height / 2, letterHeight },
    letters,
    accent,
  );
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.lineWidth = letterHeight * STROKE_WEIGHT;
  context.miterLimit = 3;
  const paint = (path: Path2D) => {
    context.clearRect(0, 0, width, height);
    context.stroke(path);
    return context.getImageData(0, 0, width, height).data;
  };
  return { width, height, letters: paint(letters), accent: paint(accent) };
}

/** Uma estrela em cada quadradinho pintado: elas se espalham por igual e as letras ficam firmes. */
export function sampleNameStars(
  lines: readonly string[],
  { width, spacing }: { width: number; spacing: number },
  random: RandomSource,
): NameStars {
  const name = paintName(lines, width);
  const stars: NameStars = { positions: [], accents: [] };
  for (let top = 0; top < name.height; top += spacing) {
    for (let left = 0; left < width; left += spacing) {
      const x = left + random() * spacing;
      const y = top + random() * spacing;
      const alphaIndex = (Math.floor(y) * width + Math.floor(x)) * 4 + 3;
      const isAccent = name.accent[alphaIndex] > MINIMUM_ALPHA;
      if (!isAccent && !(name.letters[alphaIndex] > MINIMUM_ALPHA)) continue;
      stars.positions.push(x / width - 0.5, (name.height / 2 - y) / width, 0);
      stars.accents.push(Number(isAccent));
    }
  }
  return stars;
}
