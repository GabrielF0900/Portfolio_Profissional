import { lerp } from "@/shared/math/interpolation";
import { cylinder, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createCheckMark, createPackage } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { EasedValue, fadeAtEnds, getCycleProgress, setScale } from "../motion";

const GATES_Y = -0.05;
const gates = [
  { x: -0.52, light: colors.greenLight },
  { x: 0, light: colors.amberLight },
  { x: 0.52, light: colors.blueLight },
];
const rollers = [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8];

/** Estoque, pagamento e entrega: o que cada portal confere. */
const stepIcons = [
  createCheckMark(0.26, [-0.52, 0.62, 0], colors.greenLight),
  [
    roundedBox([0.24, 0.16, 0.03], [0, 0.62, 0], colors.orange),
    roundedBox([0.24, 0.035, 0.035], [0, 0.65, 0], colors.dark, { rounding: 0.004 }),
  ],
  [
    roundedBox([0.2, 0.16, 0.16], [0.52, 0.6, 0], colors.blue),
    roundedBox([0.05, 0.165, 0.165], [0.52, 0.6, 0], colors.white, { rounding: 0.004 }),
  ],
];

/** Um pedido atravessa três portais, e cada um acende quando ele passa. */
export const orderCheckpoints: MiniatureRecipe = (addPart) => {
  addPart([
    roundedBox([1.8, 0.07, 0.36], [0, -0.42, 0], colors.dark),
    ...rollers.map((x) =>
      cylinder([0.035, 0.035, 0.33], [x, -0.375, 0], colors.gray, {
        sides: 12,
        turn: [Math.PI / 2, 0, 0],
      }),
    ),
  ]);
  const steps = gates.map(({ x, light }, index) => {
    addPart(
      [
        roundedBox([0.08, 0.72, 0.1], [-0.21, 0, 0], colors.gray),
        roundedBox([0.08, 0.72, 0.1], [0.21, 0, 0], colors.gray),
        roundedBox([0.5, 0.12, 0.12], [0, 0.36, 0], colors.gray),
      ],
      [x, GATES_Y, 0],
    );
    const lamp = addPart(
      [
        roundedBox([0.34, 0.05, 0.03], [0, 0.36, 0.07], light, { rounding: 0.01 }),
        sphere(0.045, [0, 0.52, 0], light),
      ],
      [x, GATES_Y, 0],
    );
    return { x, lamp, icon: addPart(stepIcons[index]), iconScale: new EasedValue(7.7) };
  });
  const order = addPart(createPackage(0.24));

  return (time, deltaSeconds) => {
    const progress = getCycleProgress(time, 0.2);
    const orderX = lerp(-1, 1, progress);
    order.position.set(orderX, -0.22, 0);
    setScale(order, fadeAtEnds(progress, 12));
    steps.forEach(({ x, lamp, icon, iconScale }) => {
      const distance = orderX - x;
      const isLit = distance > -0.05 && distance < 0.9;
      lamp.visible = isLit;
      setScale(icon, iconScale.follow(Number(isLit), deltaSeconds));
    });
  };
};
