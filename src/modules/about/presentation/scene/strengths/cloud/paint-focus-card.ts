import type { CanvasTexture } from "three";
import type { CloudFocus, CloudFocusIcon } from "../../../../infrastructure/cloud-focuses-data";
import { createGradient, paintTexture, traceRoundedRectangle } from "@/shared/three/canvas-texture";

const WIDTH = 608;
const HEIGHT = 400;
const LINE_COLOR = "#8fd0ff";
const ACCENT_COLOR = "#ffb775";

type IconPainter = (context: CanvasRenderingContext2D, fontFamily: string) => void;

const iconPainters: Readonly<Record<CloudFocusIcon, IconPainter>> = {
  servers(context) {
    for (const y of [-34, -8, 18]) {
      traceRoundedRectangle(context, [-34, y, 68, 20], 5);
      context.stroke();
      context.beginPath();
      context.arc(-22, y + 10, 3.6, 0, 2 * Math.PI);
      context.fill();
    }
  },
  shield(context) {
    context.beginPath();
    context.moveTo(0, -40);
    context.quadraticCurveTo(16, -28, 34, -28);
    context.quadraticCurveTo(36, 20, 0, 40);
    context.quadraticCurveTo(-36, 20, -34, -28);
    context.quadraticCurveTo(-16, -28, 0, -40);
    context.closePath();
    context.stroke();
    context.strokeStyle = ACCENT_COLOR;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(-14, 0);
    context.lineTo(-3, 12);
    context.lineTo(16, -12);
    context.stroke();
  },
  cost(context, fontFamily) {
    context.beginPath();
    context.arc(0, 0, 36, 0, 2 * Math.PI);
    context.stroke();
    context.font = `700 38px ${fontFamily}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("R$", 0, 2);
  },
};

function paintIcon(
  context: CanvasRenderingContext2D,
  icon: CloudFocusIcon,
  { x, y, scale }: { x: number; y: number; scale: number },
  fontFamily: string,
): void {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.lineWidth = 5;
  context.lineCap = context.lineJoin = "round";
  context.strokeStyle = LINE_COLOR;
  context.fillStyle = ACCENT_COLOR;
  iconPainters[icon](context, fontFamily);
  context.restore();
}

/** Cartão de um foco. Em tela estreita, só o ícone e o título, maiores. */
export function paintFocusCard(
  { icon, title, explanation }: CloudFocus,
  isNarrow: boolean,
  fontFamily: string,
): CanvasTexture {
  return paintTexture(WIDTH, HEIGHT, (context) => {
    context.fillStyle = createGradient(context, { x: 0, y: HEIGHT }, [
      [0, "rgba(30,66,150,.90)"],
      [1, "rgba(9,22,64,.90)"],
    ]);
    traceRoundedRectangle(context, [10, 10, WIDTH - 20, HEIGHT - 20], 38);
    context.fill();
    context.lineWidth = 4;
    context.strokeStyle = "rgba(140,200,255,.85)";
    context.stroke();

    context.fillStyle = "#fff";
    if (isNarrow) {
      paintIcon(context, icon, { x: WIDTH / 2, y: 136, scale: 1.9 }, fontFamily);
      context.textAlign = "center";
      context.font = `600 98px ${fontFamily}`;
      context.fillText(title, WIDTH / 2, 326);
      return;
    }
    paintIcon(context, icon, { x: 96, y: 104, scale: 1.15 }, fontFamily);
    context.font = `600 64px ${fontFamily}`;
    context.fillText(title, 166, 126);
    context.fillStyle = "#d3e2fb";
    context.font = `500 50px ${fontFamily}`;
    explanation.forEach((line, i) => context.fillText(line, 50, 240 + i * 66));
  });
}
