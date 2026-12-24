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
/** Pontos da textura para cada unidade do desenho, para o cartão ficar nítido de perto. */
const TEXTURE_SCALE = 2;
const TITLE_SIZE = 80;
const LONGEST_TITLE = 346;

/** Cartão de um certificado, com a faixa na cor de quem o emitiu. */
export function paintCertificateCard(
  { title, issuer }: CertificateCardText,
  fontFamily: string,
): CanvasTexture {
  const { stripe, border } = issuerColors[issuer] ?? defaultColors;
  return paintTexture(WIDTH * TEXTURE_SCALE, HEIGHT * TEXTURE_SCALE, (canvas) => {
    canvas.scale(TEXTURE_SCALE, TEXTURE_SCALE);
    const outline = [6, 6, WIDTH - 12, HEIGHT - 12] as const;
    canvas.fillStyle = createGradient(canvas, { x: WIDTH, y: HEIGHT }, [
      [0, "rgba(34,74,182,.97)"],
      [1, "rgba(8,20,74,.98)"],
    ]);
    traceRoundedRectangle(canvas, outline, 30);
    canvas.fill();

    canvas.save();
    canvas.clip();
    canvas.fillStyle = stripe;
    canvas.fillRect(0, 0, 26, HEIGHT);
    canvas.restore();
    canvas.lineWidth = 6;
    canvas.strokeStyle = border;
    canvas.stroke();

    canvas.fillStyle = "#fff";
    canvas.font = `700 ${TITLE_SIZE}px ${fontFamily}`;
    const scale = Math.min(1, LONGEST_TITLE / canvas.measureText(title).width);
    canvas.font = `700 ${TITLE_SIZE * scale}px ${fontFamily}`;
    canvas.fillText(title, 46, 104);
    canvas.fillStyle = border;
    canvas.font = `700 50px ${fontFamily}`;
    canvas.fillText(issuer, 46, 168);
  });
}
