import type { CanvasTexture } from "three";
import { createGradient, paintTexture, traceRoundedRectangle } from "@/shared/three/canvas-texture";

const CARD_ACCENTS = ["#5fd0ff", "#ffb070", "#a98bff", "#6ff0c0"] as const;

export function paintKanbanCard(title: string, index: number, fontFamily: string): CanvasTexture {
  return paintTexture(512, 300, (context) => {
    const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
    context.fillStyle = createGradient(context, { x: 512, y: 300 }, [
      [0, "rgba(38,78,168,.92)"],
      [1, "rgba(12,26,74,.92)"],
    ]);
    traceRoundedRectangle(context, [8, 8, 496, 284], 30);
    context.fill();
    context.lineWidth = 5;
    context.strokeStyle = "rgba(150,205,255,.95)";
    context.stroke();
    context.fillStyle = accent;
    traceRoundedRectangle(context, [8, 54, 12, 192], 6);
    context.fill();

    context.fillStyle = "#fff";
    context.font = `600 50px ${fontFamily}`;
    context.fillText(title, 48, 96);

    /* linhas de texto, responsável e etiqueta, apenas sugeridos */
    context.fillStyle = "rgba(190,215,255,.62)";
    traceRoundedRectangle(context, [48, 134, 380, 14], 7);
    context.fill();
    traceRoundedRectangle(context, [48, 168, 300, 14], 7);
    context.fill();
    context.fillStyle = accent;
    context.globalAlpha = 0.9;
    context.beginPath();
    context.arc(68, 240, 20, 0, 2 * Math.PI);
    context.fill();
    context.globalAlpha = 0.35;
    traceRoundedRectangle(context, [104, 230, 150, 20], 10);
    context.fill();
  });
}

export function paintKanbanColumn(title: string, fontFamily: string): CanvasTexture {
  return paintTexture(512, 1100, (context) => {
    context.fillStyle = createGradient(context, { x: 0, y: 1100 }, [
      [0, "rgba(34,74,176,.55)"],
      [0.5, "rgba(14,34,96,.36)"],
      [1, "rgba(10,24,72,.10)"],
    ]);
    traceRoundedRectangle(context, [8, 8, 496, 1084], 40);
    context.fill();
    context.lineWidth = 5;
    context.strokeStyle = createGradient(context, { x: 0, y: 1100 }, [
      [0, "rgba(150,210,255,.95)"],
      [1, "rgba(90,140,255,.28)"],
    ]);
    context.stroke();
    context.fillStyle = "#e8f2ff";
    context.font = `600 46px ${fontFamily}`;
    context.fillText(title, 44, 88);
    context.fillStyle = "rgba(150,200,255,.35)";
    context.fillRect(44, 116, 424, 3);
  });
}
