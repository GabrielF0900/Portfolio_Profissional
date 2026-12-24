import type { CanvasTexture } from "three";
import {
  createGradient,
  paintTexture,
  traceRoundedRectangle,
} from "@/shared/three/canvas-texture";
import type { ProjectCardData } from "../../../infrastructure/project-cards-data";

const ACCENT = "#ffc48f";

/** Parte fixa do cartão. O shader desenha a tela animada na área mais clara do meio. */
export function paintProjectCard(
  { title, lines }: ProjectCardData,
  fontFamily: string,
): CanvasTexture {
  return paintTexture(768, 600, (canvas) => {
    canvas.scale(1.2, 1.2);
    canvas.fillStyle = createGradient(canvas, { x: 0, y: 500 }, [
      [0, "rgba(32,72,170,.95)"],
      [0.55, "rgba(14,36,100,.95)"],
      [1, "rgba(7,18,58,.96)"],
    ]);
    traceRoundedRectangle(canvas, [8, 8, 624, 484], 36);
    canvas.fill();
    canvas.lineWidth = 5;
    canvas.strokeStyle = "rgba(150,208,255,.9)";
    canvas.stroke();

    canvas.fillStyle = "#fff";
    canvas.font = `700 66px ${fontFamily}`;
    canvas.fillText(title, 42, 92);
    canvas.font = `600 45px ${fontFamily}`;
    lines.forEach((line, index) => canvas.fillText(line, 42, 156 + index * 52));

    canvas.fillStyle = "rgba(150,190,255,.10)";
    traceRoundedRectangle(canvas, [30, 238, 580, 160], 22);
    canvas.fill();

    canvas.fillStyle = ACCENT;
    canvas.font = `700 42px ${fontFamily}`;
    canvas.fillText("Ver detalhes", 42, 456);
    canvas.strokeStyle = ACCENT;
    canvas.lineWidth = 6;
    canvas.lineCap = "round";
    canvas.lineJoin = "round";
    canvas.beginPath();
    canvas.moveTo(322, 442);
    canvas.lineTo(366, 442);
    canvas.moveTo(350, 427);
    canvas.lineTo(366, 442);
    canvas.lineTo(350, 457);
    canvas.stroke();
  });
}
