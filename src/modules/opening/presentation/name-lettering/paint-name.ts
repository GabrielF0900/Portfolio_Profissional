import type { Viewport } from "@/shared/three/frame-context";
import { drawLettering, measureLettering } from "../../application/lettering-layout";

const STROKE_WEIGHT = 0.1;
const VERTICAL_POSITION = 0.46;
const ACCENT_COLOR = "#ff9a4d";

function getNameLines({ isNarrow }: Viewport): string[] {
  return isNarrow ? ["GABRIEL", "FALCÃO"] : ["GABRIEL FALCÃO"];
}

function getLetterHeight(viewport: Viewport): number {
  const { width, height, isNarrow } = viewport;
  const byWidth = (width * (isNarrow ? 0.8 : 0.74)) / measureLettering(getNameLines(viewport)).width;
  const byHeight = (height * 0.2) / (isNarrow ? 1 : 1.5);
  return Math.min(byWidth, byHeight);
}

/** Pinta o nome no lugar exato em que as partículas se juntam. */
export function paintName(
  context: CanvasRenderingContext2D,
  viewport: Viewport,
  { hasAccent }: { hasAccent: boolean },
): void {
  const letterHeight = getLetterHeight(viewport);
  const name = new Path2D();
  const accent = new Path2D();
  drawLettering(
    {
      lines: getNameLines(viewport),
      centerX: viewport.width / 2,
      centerY: viewport.height * VERTICAL_POSITION,
      letterHeight,
    },
    name,
    accent,
  );

  context.lineWidth = letterHeight * STROKE_WEIGHT;
  context.miterLimit = 3;
  context.strokeStyle = "#fff";
  context.stroke(name);
  if (hasAccent) {
    context.strokeStyle = ACCENT_COLOR;
    context.stroke(accent);
  }
}
