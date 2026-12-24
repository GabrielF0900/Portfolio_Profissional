import { clamp, smootherStep } from "@/shared/math/interpolation";
import { plate, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createCheckMark, createServer, drawShieldOutline } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress } from "../motion";

const BROWSER_Y = -0.05;
const SHIELD_Y = -0.28;
const textLines = [
  { y: 0.12, width: 0.42, color: colors.amberLight },
  { y: 0.02, width: 0.6, color: [0.55, 0.75, 1.15] },
  { y: -0.08, width: 0.52, color: [0.55, 0.75, 1.15] },
  { y: -0.18, width: 0.3, color: [0.55, 0.75, 1.15] },
] as const;

/** Uma página se escreve na tela, com o servidor atrás e um escudo na frente. */
export const protectedPage: MiniatureRecipe = (addPart) => {
  addPart(createServer([0.42, -0.12, -0.42], [0.62, 1.02, 0.4]));
  const browser = addPart(
    [
      roundedBox([1.12, 0.8, 0.06], [0, 0, 0], colors.white, { rounding: 0.05 }),
      roundedBox([1.04, 0.6, 0.02], [0, -0.06, 0.03], [0.12, 0.22, 0.52], { rounding: 0.02 }),
      sphere(0.026, [-0.47, 0.325, 0.035], colors.red),
      sphere(0.026, [-0.39, 0.325, 0.035], colors.orange),
      sphere(0.026, [-0.31, 0.325, 0.035], colors.green),
      roundedBox([0.52, 0.045, 0.02], [0.12, 0.325, 0.035], colors.gray, { rounding: 0.02 }),
    ],
    [-0.14, BROWSER_Y, 0.12],
  );
  const lines = textLines.map(({ y, width, color }) =>
    addPart(
      [roundedBox([width, 0.05, 0.02], [width / 2, 0, 0], color, { rounding: 0.015 })],
      [-0.6, BROWSER_Y + y, 0.17],
    ),
  );
  const shield = addPart(
    [
      plate(drawShieldOutline, {
        depth: 0.09,
        bevel: 0.012,
        at: [0, 0, 0],
        color: [0.18, 0.62, 0.42],
      }),
      ...createCheckMark(0.42, [-0.01, 0, 0.12], colors.white),
    ],
    [0.42, SHIELD_Y, 0.34],
  );
  shield.scale.setScalar(0.72);

  return (time) => {
    const progress = getCycleProgress(time, 0.22);
    lines.forEach((line, index) => {
      const writing = smootherStep(clamp(progress * 6 - index * 0.8));
      line.scale.x = Math.max(0.001, writing * clamp((1 - progress) * 16));
    });
    browser.position.y = BROWSER_Y + Math.sin(time * 0.9) * 0.015;
    shield.rotation.y = Math.sin(time * 0.9) * 0.45;
    shield.position.y = SHIELD_Y + Math.sin(time * 1.3) * 0.025;
  };
};
