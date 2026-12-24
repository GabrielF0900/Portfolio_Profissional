import type { Texture } from "three";
import { createGradient, paintTexture, traceRoundedRectangle } from "@/shared/three/canvas-texture";
import { createImagePanel, type ImagePanel } from "@/shared/three/station/image-panel";
import type { StationContext } from "@/shared/three/station/station-context";

const TEXTURE = { width: 1100, height: 170 };
const SIZE = [1.72, 0.266] as const;
const TEXT_SIZE = 86;
const LARGEST_TEXT = 1010;
const FADE_SPEED = 2.2;
/** Mais longe que isto, as placas se encostariam no fundo do corredor. */
const FARTHEST = 19;

function paintSign(name: string, fontFamily: string): Texture {
  const { width, height } = TEXTURE;
  return paintTexture(width, height, (canvas) => {
    canvas.fillStyle = createGradient(canvas, { x: 0, y: height }, [
      [0, "rgba(24,58,150,.97)"],
      [1, "rgba(6,18,62,.97)"],
    ]);
    traceRoundedRectangle(canvas, [5, 5, width - 10, height - 10], 30);
    canvas.fill();
    canvas.lineWidth = 6;
    canvas.strokeStyle = "#8fd6ff";
    canvas.stroke();
    canvas.fillStyle = "#fff";
    canvas.textAlign = "center";
    canvas.font = `800 ${TEXT_SIZE}px ${fontFamily}`;
    const fit = Math.min(1, LARGEST_TEXT / canvas.measureText(name).width);
    canvas.font = `800 ${TEXT_SIZE * fit}px ${fontFamily}`;
    canvas.fillText(name, width / 2, 114);
  });
}

/** Placa pendurada acima de um rack, para ler a área de longe. */
export class RackSign {
  readonly object: ImagePanel;
  private readonly opacity = { value: 0 };

  constructor({ fontFamily }: StationContext, name: string, z: number) {
    this.object = createImagePanel(paintSign(name, fontFamily), SIZE, this.opacity, 4);
    this.object.position.set(1.13, 2.62, z + 0.4);
  }

  update(deltaSeconds: number, cameraZ: number, isOverview: boolean): void {
    const isInView = isOverview && cameraZ - this.object.position.z < FARTHEST;
    this.opacity.value +=
      (Number(isInView) - this.opacity.value) * (1 - Math.exp(-deltaSeconds * FADE_SPEED));
    this.object.visible = this.opacity.value > 0.01;
  }
}
