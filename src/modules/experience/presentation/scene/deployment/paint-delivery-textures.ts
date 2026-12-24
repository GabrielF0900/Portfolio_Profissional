import type { CanvasTexture } from "three";
import {
  createGradient,
  paintTexture,
  traceRoundedRectangle,
} from "@/shared/three/canvas-texture";

const GREEN_OUTLINE = "#6ff0c0";

const codeLines = [
  { indent: 34, width: 70, color: "#ffb775" },
  { indent: 116, width: 120, color: "#9fd4ff" },
  { indent: 60, width: 150, color: "#fff" },
  { indent: 60, width: 96, color: "#9fd4ff" },
  { indent: 34, width: 54, color: "#ffb775" },
];

function traceCheckMark(
  canvas: CanvasRenderingContext2D,
  points: readonly (readonly [number, number])[],
  lineWidth: number,
): void {
  canvas.lineWidth = lineWidth;
  canvas.lineCap = "round";
  canvas.lineJoin = "round";
  canvas.beginPath();
  points.forEach(([x, y]) => canvas.lineTo(x, y));
  canvas.stroke();
}

/** Folha de código. Depois do build, ela ganha o selo de aprovada. */
export function paintCodeSheet(isApproved: boolean): CanvasTexture {
  return paintTexture(640, 480, (canvas) => {
    canvas.scale(2, 2);
    canvas.fillStyle = createGradient(canvas, { x: 0, y: 240 }, [
      [0, "rgba(44,96,216,.98)"],
      [1, "rgba(12,30,96,.98)"],
    ]);
    traceRoundedRectangle(canvas, [6, 6, 308, 228], 24);
    canvas.fill();
    canvas.lineWidth = 6;
    canvas.strokeStyle = isApproved ? GREEN_OUTLINE : "#9fd4ff";
    canvas.stroke();

    codeLines.forEach(({ indent, width, color }, index) => {
      canvas.fillStyle = color;
      traceRoundedRectangle(canvas, [indent, 38 + index * 38, width, 14], 7);
      canvas.fill();
    });
    if (!isApproved) return;

    canvas.fillStyle = "#4be3a4";
    canvas.beginPath();
    canvas.arc(248, 172, 42, 0, 2 * Math.PI);
    canvas.fill();
    canvas.strokeStyle = "#05241a";
    traceCheckMark(canvas, [[229, 173], [243, 187], [269, 157]], 11);
  });
}

export function paintOnlineBadge(fontFamily: string): CanvasTexture {
  return paintTexture(420, 130, (canvas) => {
    canvas.fillStyle = "rgba(4,40,30,.92)";
    traceRoundedRectangle(canvas, [6, 6, 408, 118], 56);
    canvas.fill();
    canvas.lineWidth = 5;
    canvas.strokeStyle = GREEN_OUTLINE;
    canvas.stroke();
    traceCheckMark(canvas, [[64, 66], [84, 86], [118, 46]], 12);
    canvas.fillStyle = "#fff";
    canvas.font = `700 66px ${fontFamily}`;
    canvas.fillText("No ar", 160, 88);
  });
}
