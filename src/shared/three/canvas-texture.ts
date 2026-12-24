import { CanvasTexture } from "three";

export function paintTexture(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

export function traceRoundedRectangle(
  context: CanvasRenderingContext2D,
  [x, y, width, height]: readonly [number, number, number, number],
  radius: number,
): void {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

export function createGradient(
  context: CanvasRenderingContext2D,
  end: { x: number; y: number },
  colorStops: readonly (readonly [offset: number, color: string])[],
): CanvasGradient {
  const gradient = context.createLinearGradient(0, 0, end.x, end.y);
  colorStops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  return gradient;
}
