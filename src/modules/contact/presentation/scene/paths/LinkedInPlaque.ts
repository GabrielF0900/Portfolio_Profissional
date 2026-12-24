import type { Shape } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import type { StationContext } from "@/shared/three/station/station-context";
import {
  cylinder,
  drawRoundedRectangle,
  plate,
  roundedBox,
  sphere,
  tube,
  type Point3,
} from "@/shared/three/station/solid-shapes";
import { ContactObject, type ContactObjectOptions } from "./ContactObject";

const letterColor: Rgb = [1.6, 1.6, 1.62];
const LETTER_Z = 0.078;
const CONTACT_COUNT = 7;

/** Letra N, com o arco e as duas hastes. */
function drawLetterN(shape: Shape): void {
  shape.moveTo(-0.035, -0.17);
  shape.lineTo(0.045, -0.17);
  shape.lineTo(0.045, -0.02);
  shape.bezierCurveTo(0.045, 0.075, 0.15, 0.075, 0.15, -0.02);
  shape.lineTo(0.15, -0.17);
  shape.lineTo(0.23, -0.17);
  shape.lineTo(0.23, 0);
  shape.bezierCurveTo(0.23, 0.155, 0.085, 0.16, 0.045, 0.085);
  shape.lineTo(0.045, 0.125);
  shape.lineTo(-0.035, 0.125);
  shape.closePath();
}

/** Contatos em volta da placa, ligados uns aos outros. */
function createContactParts(): ColoredPart[] {
  const points = Array.from({ length: CONTACT_COUNT }, (_, index): Point3 => {
    const angle = (index / CONTACT_COUNT) * 2 * Math.PI + 0.3;
    const radius = 0.47 + 0.04 * Math.sin(index * 2.7);
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.84, -0.06];
  });
  return points.flatMap((point, index) => [
    sphere(0.026, point, index % 3 ? [0.4, 1.2, 2.2] : [2.2, 1.15, 0.45]),
    tube([point, points[(index + 1) % CONTACT_COUNT]], 0.005, [0.24, 0.6, 1.25], 2),
  ]);
}

/** LinkedIn: a placa azul com as letras em relevo e uma rede de contatos em volta. */
export class LinkedInPlaque extends ContactObject {
  private readonly contacts;

  constructor(context: StationContext, options: ContactObjectOptions) {
    super(context, options);
    this.contacts = this.createSolid(createContactParts());
    this.body.add(
      this.createSolid([
        plate(drawRoundedRectangle(0.56, 0.56, 0.08), {
          depth: 0.07, bevel: 0.016, at: [0, 0, -0.035], color: [0.03, 0.33, 0.92],
        }),
      ]),
      this.createSolid(
        [
          plate(drawLetterN, { depth: 0.03, bevel: 0.004, at: [0, 0, -0.015], color: letterColor }),
          roundedBox([0.084, 0.3, 0.038], [-0.15, -0.0225, 0], letterColor, { rounding: 0.005 }),
          cylinder([0.05, 0.05, 0.038], [-0.15, 0.19, 0], letterColor, {
            sides: 36, turn: [Math.PI / 2, 0, 0],
          }),
        ],
        LETTER_Z,
      ),
    );
    this.object.add(this.contacts);
  }

  protected animate(time: number, sway: number): void {
    this.contacts.rotation.set(
      0,
      Math.sin(time * 0.31) * 0.3 * sway,
      Math.sin(time * 0.22) * 0.35 * sway,
    );
  }
}
