import { clamp, smootherStep } from "@/shared/math/interpolation";
import { cylinder, roundedBox } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createPackage } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { setScale } from "../motion";

const QUARTER_TURN = Math.PI / 2;
const SECONDS_PER_ORDER = 1.9;
const GEAR_STEP = Math.PI / 4;
const rollers = [-0.82, -0.62, -0.42, -0.22, -0.02, 0.16];
const orderColors = [colors.orange, colors.blue, colors.green, colors.violet, colors.orange];

/** Pedidos esperam em fila e entram um por vez na máquina que os processa. */
export const orderQueue: MiniatureRecipe = (addPart) => {
  addPart([
    roundedBox([1.16, 0.08, 0.42], [-0.34, -0.4, 0], colors.dark),
    ...rollers.map((x) =>
      cylinder([0.04, 0.04, 0.38], [x, -0.35, 0], colors.gray, {
        sides: 12,
        turn: [QUARTER_TURN, 0, 0],
      }),
    ),
    roundedBox([0.62, 0.94, 0.6], [0.54, -0.02, 0], [0.24, 0.32, 0.56], { rounding: 0.06 }),
    roundedBox([0.03, 0.44, 0.42], [0.22, -0.1, 0], colors.dark, { rounding: 0.01 }),
    roundedBox([0.44, 0.2, 0.02], [0.54, 0.26, 0.3], colors.dark, { rounding: 0.02 }),
  ]);
  const gear = addPart(
    [
      cylinder([0.13, 0.13, 0.06], [0, 0, 0], colors.orange, { turn: [QUARTER_TURN, 0, 0] }),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((tooth) =>
        roundedBox([0.07, 0.36, 0.055], [0, 0, 0], colors.orange, {
          rounding: 0.01,
          turn: [0, 0, (tooth * Math.PI) / 8],
        }),
      ),
      cylinder([0.05, 0.05, 0.08], [0, 0, 0], colors.dark, {
        sides: 18,
        turn: [QUARTER_TURN, 0, 0],
      }),
    ],
    [0.54, -0.14, 0.33],
  );
  const orders = orderColors.map((color) => addPart(createPackage(0.22, color)));
  const lamps = [0, 1, 2].map((index) =>
    addPart([
      roundedBox([0.09, 0.09, 0.02], [0.42 + index * 0.12, 0.26, 0.315], colors.greenLight, {
        rounding: 0.015,
      }),
    ]),
  );

  return (time) => {
    const processedCount = Math.floor(time / SECONDS_PER_ORDER);
    const advance = smootherStep(clamp((time / SECONDS_PER_ORDER - processedCount) * 2.4));
    orders.forEach((order, index) => {
      const count = orders.length;
      const place = (((index - processedCount) % count) + count) % count;
      const position = place - advance;
      order.position.set(0.1 - position * 0.25, -0.2, 0);
      const entry = clamp((position + 1) * 1.6 - (position < 0 ? 0.2 : 0));
      setScale(order, entry * clamp((4.4 - position) * 2));
    });
    gear.rotation.z = -(processedCount + advance) * GEAR_STEP;
    lamps.forEach((lamp, index) => {
      lamp.visible = (processedCount + index) % lamps.length === 0 || advance < 0.6;
    });
  };
};
