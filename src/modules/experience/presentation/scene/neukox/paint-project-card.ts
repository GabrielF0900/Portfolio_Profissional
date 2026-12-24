import type { CanvasTexture } from "three";
import {
  createGradient,
  paintTexture,
  traceRoundedRectangle,
} from "@/shared/three/canvas-texture";
import type { ProjectCardData } from "../../../infrastructure/project-cards-data";

const ACCENT = "#ffbd78";

/** Parte fixa do cartão. O shader desenha a tela animada na área mais clara do meio. */
export function paintProjectCard(
  { title, lines }: ProjectCardData,
  fontFamily: string,
): CanvasTexture {
  return paintTexture(1024, 800, (canvas) => {
    canvas.scale(1.6, 1.6);
    canvas.fillStyle = createGradient(canvas, { x: 0, y: 500 }, [
      [0, "rgba(46,104,236,.96)"],
      [0.5, "rgba(20,50,146,.96)"],
      [1, "rgba(9,22,78,.97)"],
    ]);
    traceRoundedRectangle(canvas, [8, 8, 624, 484], 36);
    canvas.fill();
    canvas.lineWidth = 5;
    canvas.strokeStyle = "#a6dcff";
    canvas.stroke();

    canvas.fillStyle = "#fff";
    canvas.font = `700 66px ${fontFamily}`;
    canvas.fillText(title, 42, 92);
    canvas.font = `600 45px ${fontFamily}`;
    canvas.fillStyle = "#e6f1ff";
    lines.forEach((line, index) => canvas.fillText(line, 42, 156 + index * 52));

    canvas.fillStyle = "rgba(4,12,48,.55)";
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
