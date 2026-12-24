import type { IUniform, Texture } from "three";
import { paintTexture } from "@/shared/three/canvas-texture";
import { createImagePanel, type ImagePanel } from "@/shared/three/station/image-panel";

export interface MiniatureCaptionText {
  title: string;
  caption: string;
}

interface CaptionLine {
  text: string;
  weight: number;
  size: number;
  y: number;
  color: string;
}

const TEXTURE_SIZE = [1100, 250] as const;
const PANEL_SIZE = [1.42, 0.3227] as const;
const MAXIMUM_TEXT_WIDTH = 1040;

/** Nome do projeto e o que ele faz. No celular o nome já está na lista, então sai daqui. */
export class MiniatureCaption {
  readonly object: ImagePanel;
  private readonly textures = new Map<boolean, Texture>();
  private isNarrow: boolean | null = null;

  constructor(
    private readonly text: MiniatureCaptionText,
    private readonly fontFamily: string,
    opacity: IUniform<number>,
  ) {
    this.object = createImagePanel(null, PANEL_SIZE, opacity, 9);
    this.object.material.depthTest = false;
  }

  setLayout(isNarrow: boolean): void {
    if (this.isNarrow === isNarrow) return;
    this.isNarrow = isNarrow;
    const texture = this.textures.get(isNarrow) ?? this.paint(this.getLines(isNarrow));
    this.textures.set(isNarrow, texture);
    this.object.material.uniforms.uMap.value = texture;
    this.object.position.set(0, isNarrow ? -0.54 : -0.76, 0.35);
    this.object.scale.setScalar(isNarrow ? 1.22 : 1);
  }

  private getLines(isNarrow: boolean): CaptionLine[] {
    const { title, caption } = this.text;
    if (isNarrow) return [{ text: caption, weight: 700, size: 84, y: 120, color: "#fff" }];
    return [
      { text: title, weight: 700, size: 84, y: 96, color: "#fff" },
      { text: caption, weight: 600, size: 60, y: 184, color: "#ffd0a2" },
    ];
  }

  private paint(lines: readonly CaptionLine[]): Texture {
    return paintTexture(...TEXTURE_SIZE, (canvas) => {
      canvas.textAlign = "center";
      canvas.shadowColor = "#000614";
      canvas.shadowBlur = 16;
      lines.forEach(({ text, weight, size, y, color }) => {
        const setFont = (fontSize: number) => {
          canvas.font = `${weight} ${fontSize}px ${this.fontFamily}`;
        };
        setFont(size);
        const { width } = canvas.measureText(text);
        if (width > MAXIMUM_TEXT_WIDTH) setFont((size * MAXIMUM_TEXT_WIDTH) / width);
        canvas.fillStyle = color;
        /* duas passadas deixam a sombra mais firme */
        canvas.fillText(text, TEXTURE_SIZE[0] / 2, y);
        canvas.fillText(text, TEXTURE_SIZE[0] / 2, y);
      });
    });
  }
}
