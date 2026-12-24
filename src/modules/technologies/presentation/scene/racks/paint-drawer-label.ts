import type { Texture } from "three";
import { paintTexture } from "@/shared/three/canvas-texture";
import type { DrawerPlacement } from "./drawer-layout";

export interface DrawerLabel {
  name: string;
  role: string;
  /** "4 projetos", ou nada quando nenhum projeto usa a tecnologia. */
  projectCount: string | null;
}

/** Medidas em metros, como as do rack. */
const textSizes = {
  wide: { name: 0.136, nameAlone: 0.172, role: 0.077 },
  half: { name: 0.104, nameAlone: 0.132, role: 0.064 },
} as const;
const COUNT_SIZE = 0.068;
/** Espaço à direita para o gráfico e as luzes. */
const RIGHT_MARGIN = { withMeter: 0.72, plain: 0.13 } as const;
/** Em proporção à altura da gaveta, o espaço do símbolo. */
export const SYMBOL_SPACE = 1.2;

/** Nome, papel e número de projetos. No celular fica só o nome, maior. */
export function paintDrawerLabel(
  { name, role, projectCount }: DrawerLabel,
  { width, height, isHalfWidth }: DrawerPlacement,
  fontFamily: string,
  isNarrow: boolean,
): Texture {
  const textureWidth = isHalfWidth ? 1100 : 1800;
  const scale = textureWidth / width;
  const sizes = textSizes[isHalfWidth ? "half" : "wide"];
  const left = height * SYMBOL_SPACE;
  const rightMargin = isHalfWidth ? RIGHT_MARGIN.plain : RIGHT_MARGIN.withMeter;
  const maximumWidth = (width - left - rightMargin) * scale;

  return paintTexture(textureWidth, Math.round(height * scale), (canvas) => {
    const middle = (height * scale) / 2;
    const write = (text: string, weight: number, size: number, color: string, y: number) => {
      const getFont = (pixels: number) => `${weight} ${pixels}px ${fontFamily}`;
      canvas.font = getFont(size * scale);
      const fit = Math.min(1, maximumWidth / canvas.measureText(text).width);
      canvas.font = getFont(size * scale * fit);
      canvas.fillStyle = color;
      canvas.fillText(text, left * scale, y);
    };

    if (isNarrow) {
      write(name, 800, sizes.nameAlone, "#ffffff", middle + sizes.nameAlone * scale * 0.36);
      return;
    }
    const detail = isHalfWidth && projectCount ? `${role}, ${projectCount}` : role;
    write(name, 800, sizes.name, "#ffffff", middle - 0.002 * scale);
    write(detail, 700, sizes.role, "#ffcf96", middle + sizes.role * scale * 1.42);
    if (isHalfWidth || !projectCount) return;
    canvas.font = `700 ${COUNT_SIZE * scale}px ${fontFamily}`;
    canvas.fillStyle = "#e2f0ff";
    canvas.fillText(projectCount, textureWidth - 0.62 * scale, height * scale * 0.36);
  });
}
