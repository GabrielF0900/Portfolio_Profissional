import { Group } from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { StationContext } from "@/shared/three/station/station-context";
import {
  drawPolygon,
  drawRoundedRectangle,
  plate,
  roundedBox,
} from "@/shared/three/station/solid-shapes";
import { ContactObject, type ContactObjectOptions } from "./ContactObject";

const WIDTH = 0.66;
const HEIGHT = 0.45;
const [right, top] = [WIDTH / 2, HEIGHT / 2];
const CYCLE_SECONDS = 8;
const OPEN_FLAP_ANGLE = -3.36;
const LETTER_RISE = 0.23;
/** Momento do ciclo mostrado quando a pessoa prefere pouco movimento: carta à vista. */
const STILL_SECONDS = 3.6;

const paper: Rgb = [1.3, 1.3, 1.3];
const ink: Rgb = [0.12, 0.3, 0.85];
const backColor: Rgb = [0.34, 0.5, 0.95];
const sideColor: Rgb = [0.72, 0.9, 1.22];
const frontColor: Rgb = [1.1, 1.18, 1.32];
const flapColor: Rgb = [1.36, 0.44, 0.06];

/** Sobe entre `from` e `to` e fica em 1 até voltar. Tempos em segundos do ciclo. */
function risesAndFalls(seconds: number, from: number, until: number, duration: number): number {
  return (
    smoothStep((seconds - from) / duration) * (1 - smoothStep((seconds - until) / duration))
  );
}

/** E-mail: o envelope se abre e a carta sobe. */
export class Envelope extends ContactObject {
  private readonly flap = new Group();
  private readonly letter: Group = new Group();

  constructor(context: StationContext, options: ContactObjectOptions) {
    super(context, options);
    const triangle = (points: [number, number][], color: Rgb) =>
      plate(drawPolygon(points), { depth: 0.008, bevel: 0.004, at: [0, 0, 0], color });

    this.letter.add(
      this.createSolid([
        plate(drawRoundedRectangle(WIDTH - 0.09, HEIGHT - 0.05, 0.02), {
          depth: 0.006, bevel: 0.003, at: [0, 0, 0], color: paper,
        }),
        roundedBox([0.28, 0.026, 0.008], [-0.08, 0.13, 0.01], [1.3, 0.42, 0.06], { rounding: 0.004 }),
        roundedBox([0.42, 0.015, 0.006], [-0.01, 0.078, 0.01], ink, { rounding: 0.003 }),
        roundedBox([0.42, 0.015, 0.006], [-0.01, 0.038, 0.01], ink, { rounding: 0.003 }),
        roundedBox([0.28, 0.015, 0.006], [-0.08, -0.002, 0.01], ink, { rounding: 0.003 }),
      ]),
    );
    this.flap.add(this.createSolid([triangle([[-right, 0], [right, 0], [0, -0.28]], flapColor)]));
    this.body.add(
      this.createSolid(
        [
          plate(drawRoundedRectangle(WIDTH, HEIGHT, 0.024), {
            depth: 0.012, bevel: 0.006, at: [0, 0, 0], color: backColor,
          }),
        ],
        -0.055,
      ),
      this.letter,
      this.createSolid(
        [
          triangle([[-right, top], [-right, -top], [0.02, -0.02]], sideColor),
          triangle([[right, top], [-0.02, -0.02], [right, -top]], sideColor),
        ],
        0.012,
      ),
      this.createSolid([triangle([[-right, -top], [right, -top], [0, 0.05]], frontColor)], 0.028),
      this.flap,
    );
    this.letter.position.z = -0.022;
    this.flap.position.y = top;
  }

  protected animate(time: number, sway: number): void {
    const seconds = sway ? time % CYCLE_SECONDS : STILL_SECONDS;
    const opening = risesAndFalls(seconds, 0.8, 6.2, 1.1);
    this.flap.rotation.x = opening * OPEN_FLAP_ANGLE;
    this.flap.position.z = lerp(0.046, -0.04, opening);
    this.letter.position.y = risesAndFalls(seconds, 1.6, 5.2, 1.15) * LETTER_RISE;
  }
}
