import type { Texture } from "three";
import { createGradient, paintTexture, traceRoundedRectangle } from "@/shared/three/canvas-texture";

export const NAME_TEXTURE = { width: 1000, height: 340 } as const;
const LONGEST_SINGLE_LINE = 17;
const SHORT_FIRST_WORD = 9;
const PADDING = { x: 44, y: 26 };

/** Divide o nome em duas linhas de tamanho parecido, quando ele não cabe em uma. */
export function splitSkillName(name: string, isAlwaysSplit: boolean): string[] {
  const words = name.split(" ");
  if (words.length < 2 || (!isAlwaysSplit && name.length <= LONGEST_SINGLE_LINE)) return [name];
  if (words.length > 2 && words[0].length < SHORT_FIRST_WORD) {
    return [words.slice(0, -1).join(" "), words[words.length - 1]];
  }
  return [words[0], words.slice(1).join(" ")];
}

/** Nome em uma placa escura, legível na frente das luzes da sala. */
export function paintSkillName(name: string, fontFamily: string, isNarrow: boolean): Texture {
  const { width, height } = NAME_TEXTURE;
  const size = isNarrow ? 116 : 92;
  const lineHeight = size * 1.12;
  const lines = splitSkillName(name, isNarrow);
  return paintTexture(width, height, (canvas) => {
    canvas.font = `800 ${size}px ${fontFamily}`;
    canvas.textAlign = "center";
    const textWidth = Math.max(...lines.map((line) => canvas.measureText(line).width));
    const plateWidth = Math.min(width - 8, textWidth + PADDING.x * 2);
    const plateHeight = lines.length * lineHeight + PADDING.y * 2 - size * 0.14;
    traceRoundedRectangle(canvas, [(width - plateWidth) / 2, 4, plateWidth, plateHeight], 44);
    canvas.fillStyle = createGradient(canvas, { x: 0, y: plateHeight }, [
      [0, "rgba(14,38,108,.88)"],
      [1, "rgba(4,12,46,.9)"],
    ]);
    canvas.fill();
    canvas.fillStyle = "#fff";
    lines.forEach((line, index) =>
      canvas.fillText(line, width / 2, PADDING.y + size * 0.82 + index * lineHeight),
    );
  });
}
