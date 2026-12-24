import type { IUniform, Texture } from "three";
import { createGradient, paintTexture, traceRoundedRectangle } from "../canvas-texture";
import { createImagePanel, type ImagePanel } from "./image-panel";
import type { StationContext } from "./station-context";

const TEXTURE_HEIGHT = 250;
const SIDE_MARGIN = 70;
const TEXT_PADDING = 58;
const DETAIL_SIZE = 66;

export interface StationLabelOptions {
  title: string;
  /** Segunda linha, que sai no celular para o título ficar maior. */
  detail?: string;
  position: readonly [number, number, number];
  width: number;
  /** Largura da textura: menor deixa o texto maior dentro da mesma placa. */
  textureWidth?: number;
  opacity: IUniform<number>;
}

/** Diminui a letra se o texto não couber, e devolve o tamanho usado e a largura final. */
function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  font: { weight: number; size: number; family: string },
  maximumWidth: number,
): { font: string; width: number } {
  const getFont = (size: number) => `${font.weight} ${size}px ${font.family}`;
  context.font = getFont(font.size);
  const scale = Math.min(1, maximumWidth / context.measureText(text).width);
  context.font = getFont(font.size * scale);
  return { font: context.font, width: context.measureText(text).width };
}

/** Placa com o nome de uma peça da estação. */
export class StationLabel {
  readonly object: ImagePanel;
  private readonly textures = new Map<boolean, Texture>();
  private isNarrow: boolean | null = null;

  constructor(
    private readonly context: StationContext,
    private readonly options: StationLabelOptions,
  ) {
    const { width, position, opacity } = options;
    const size = [width, (width * TEXTURE_HEIGHT) / this.textureWidth] as const;
    this.object = createImagePanel(null, size, opacity, 8);
    this.object.material.depthTest = false;
    this.object.position.set(...position);
  }

  setLayout(isNarrow: boolean): void {
    if (this.isNarrow === isNarrow) return;
    this.isNarrow = isNarrow;
    const texture = this.textures.get(isNarrow) ?? this.paint(isNarrow);
    this.textures.set(isNarrow, texture);
    this.object.material.uniforms.uMap.value = texture;
  }

  private get textureWidth(): number {
    return this.options.textureWidth ?? 760;
  }

  private paint(isNarrow: boolean): Texture {
    const { title } = this.options;
    const detail = isNarrow ? undefined : this.options.detail;
    const family = this.context.fontFamily;
    const width = this.textureWidth;
    const titleSize = isNarrow ? 124 : detail ? 82 : 104;

    return paintTexture(width, TEXTURE_HEIGHT, (canvas) => {
      const maximumWidth = width - SIDE_MARGIN;
      const titleText = fitText(canvas, title, { weight: 700, size: titleSize, family }, maximumWidth);
      const detailText =
        detail && fitText(canvas, detail, { weight: 700, size: DETAIL_SIZE, family }, maximumWidth);
      const textWidth = Math.max(titleText.width, detailText ? detailText.width : 0);
      const plateWidth = Math.min(width - 8, textWidth + TEXT_PADDING);
      const plateHeight = detail ? 236 : 170;

      canvas.fillStyle = createGradient(canvas, { x: 0, y: plateHeight }, [
        [0, "rgba(22,52,138,.95)"],
        [1, "rgba(5,14,50,.96)"],
      ]);
      traceRoundedRectangle(canvas, [(width - plateWidth) / 2, 5, plateWidth, plateHeight], 38);
      canvas.fill();
      canvas.lineWidth = 6;
      canvas.strokeStyle = createGradient(canvas, { x: width, y: 0 }, [
        [0.15, "#6fd2ff"],
        [0.5, "#d6efff"],
        [0.85, "#9f8dff"],
      ]);
      canvas.stroke();

      canvas.textAlign = "center";
      canvas.fillStyle = "#fff";
      canvas.font = titleText.font;
      canvas.fillText(title, width / 2, detail ? 100 : 85 + titleSize * 0.36);
      if (!detail || !detailText) return;
      canvas.fillStyle = "#ffc182";
      canvas.font = detailText.font;
      canvas.fillText(detail, width / 2, 188);
    });
  }
}
