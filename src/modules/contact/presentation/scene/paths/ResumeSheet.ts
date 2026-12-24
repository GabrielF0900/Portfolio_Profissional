import { Group, type Texture } from "three";
import { createImagePanel } from "@/shared/three/station/image-panel";
import type { StationContext } from "@/shared/three/station/station-context";
import {
  cylinder,
  drawPolygon,
  drawRoundedRectangle,
  plate,
} from "@/shared/three/station/solid-shapes";
import { ContactObject, type ContactObjectOptions } from "./ContactObject";

/** Mesma proporção da página do currículo. */
const PAGE = { width: 0.448, height: 0.58 };
const FRAME = 0.034;
const BUTTON = { x: 0.205, y: -0.2, z: 0.075 };
const ARROW: readonly (readonly [number, number])[] = [
  [-0.03, 0.09], [-0.03, 0.005], [-0.082, 0.005], [0, -0.085],
  [0.082, 0.005], [0.03, 0.005], [0.03, 0.09],
];

/** Currículo: a primeira página verdadeira, com a seta de baixar. */
export class ResumeSheet extends ContactObject {
  private readonly downloadButton = new Group();

  constructor(context: StationContext, options: ContactObjectOptions, page: Texture) {
    super(context, options);
    const { width, height } = PAGE;
    const sheet = createImagePanel(page, [width, height], this.opacity, 3.7);
    sheet.position.z = 0.014;
    this.downloadButton.add(
      this.createSolid([
        cylinder([0.13, 0.13, 0.034], [0, 0, 0], [1.34, 0.4, 0.03], {
          sides: 48, turn: [Math.PI / 2, 0, 0],
        }),
        plate(drawPolygon(ARROW), {
          depth: 0.016, bevel: 0.004, at: [0, 0, 0.018], color: [1.7, 1.7, 1.7],
        }),
      ]),
    );
    this.body.add(
      this.createSolid(
        [
          plate(drawRoundedRectangle(width + FRAME, height + FRAME, 0.026), {
            depth: 0.016, bevel: 0.006, at: [0, 0, 0], color: [0.4, 0.68, 1.3],
          }),
        ],
        -0.014,
      ),
      sheet,
      this.downloadButton,
    );
  }

  protected animate(time: number, sway: number): void {
    const jump = Math.abs(Math.sin(time * 1.5)) * 0.028 * sway;
    this.downloadButton.position.set(BUTTON.x, BUTTON.y + jump, BUTTON.z);
  }
}
