import type { CanvasTexture } from "three";
import {
  createGradient,
  paintTexture,
  traceRoundedRectangle,
} from "@/shared/three/canvas-texture";

export interface CertificateCardText {
  title: string;
  issuer: string;
}

interface IssuerColors {
  stripe: string;
  border: string;
}

const issuerColors: Readonly<Record<string, IssuerColors>> = {
  Rocketseat: { stripe: "#8257e5", border: "#c9b4ff" },
  DIO: { stripe: "#e4105d", border: "#ffb0cc" },
  Udemy: { stripe: "#a435f0", border: "#e3bcff" },
  Alura: { stripe: "#0a6cbf", border: "#a9d8ff" },
  "Talent Cloud": { stripe: "#0d8f8a", border: "#a4f3ea" },
  "Scrum Study": { stripe: "#1f8f3f", border: "#b4f5c4" },
};
const defaultColors: IssuerColors = { stripe: "#3f7bff", border: "#96d0ff" };

const WIDTH = 420;
const HEIGHT = 210;
const TITLE_SIZE = 74;
const LONGEST_TITLE = 340;

/** Cartão de um certificado, com a faixa na cor de quem o emitiu. */
export function paintCertificateCard(
  { title, issuer }: CertificateCardText,
  fontFamily: string,
): CanvasTexture {
  const { stripe, border } = issuerColors[issuer] ?? defaultColors;
  return paintTexture(WIDTH, HEIGHT, (canvas) => {
    const outline = [6, 6, WIDTH - 12, HEIGHT - 12] as const;
    canvas.fillStyle = createGradient(canvas, { x: WIDTH, y: HEIGHT }, [
      [0, "rgba(22,48,128,.96)"],
      [1, "rgba(7,18,60,.97)"],
    ]);
    traceRoundedRectangle(canvas, outline, 30);
    canvas.fill();

    canvas.save();
    canvas.clip();
    canvas.fillStyle = stripe;
    canvas.fillRect(0, 0, 22, HEIGHT);
    canvas.restore();
    canvas.lineWidth = 5;
    canvas.strokeStyle = border;
    canvas.stroke();

    canvas.fillStyle = "#fff";
    canvas.font = `700 ${TITLE_SIZE}px ${fontFamily}`;
    const scale = Math.min(1, LONGEST_TITLE / canvas.measureText(title).width);
    canvas.font = `700 ${TITLE_SIZE * scale}px ${fontFamily}`;
    canvas.fillText(title, 46, 104);
    canvas.fillStyle = "#dbe8ff";
    canvas.font = `600 44px ${fontFamily}`;
    canvas.fillText(issuer, 46, 164);
  });
}
