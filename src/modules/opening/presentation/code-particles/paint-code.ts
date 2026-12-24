import type { Viewport } from "@/shared/three/frame-context";
import { openingCodeData } from "../../infrastructure/opening-code-data";

const CHARACTER_WIDTH = 0.6;
const LINE_HEIGHT = 1.75;

export function paintCode(
  context: CanvasRenderingContext2D,
  { width, height, isNarrow }: Viewport,
  fontFamily: string,
): void {
  const lines = isNarrow ? openingCodeData.narrow : openingCodeData.wide;
  const columns = isNarrow ? 36 : 66;
  const fontSize = Math.min(width / columns / CHARACTER_WIDTH, height * 0.0245);
  context.font = `500 ${fontSize}px ${fontFamily}, monospace`;
  context.fillStyle = "#fff";

  const left = (width - context.measureText(lines[0]).width) / 2;
  const top = height * 0.42 - ((lines.length - 1) * fontSize * LINE_HEIGHT) / 2;
  lines.forEach((line, i) => context.fillText(line, left, top + i * fontSize * LINE_HEIGHT));
}
