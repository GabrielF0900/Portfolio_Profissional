import { clamp, smootherStep } from "@/shared/math/interpolation";
import { cylinder, roundedBox } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createDatabase, createServer } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress, setScale } from "../motion";

const GROUND_Y = -0.53;
const LINE_THICKNESS = 0.008;
const lineColor = [0.6, 1.2, 2.2] as const;

function createBlueprintSheet() {
  const verticalLines = [-3, -2, -1, 0, 1, 2, 3].map((step) =>
    roundedBox([LINE_THICKNESS, 0.01, 1], [step * 0.24, -0.525, 0], lineColor),
  );
  const horizontalLines = [-2, -1, 0, 1, 2].map((step) =>
    roundedBox([1.52, 0.01, LINE_THICKNESS], [0, -0.525, step * 0.23], lineColor),
  );
  return [
    roundedBox([1.6, 0.04, 1.05], [0, -0.55, 0], [0.1, 0.26, 0.72], { rounding: 0.02 }),
    ...verticalLines,
    ...horizontalLines,
    cylinder([0.05, 0.05, 1.08], [-0.82, -0.52, 0], [0.14, 0.34, 0.9], {
      sides: 16,
      turn: [Math.PI / 2, 0, 0],
    }),
  ];
}

/** Servidor, banco e aplicação se levantam de uma planta, criados por código. */
export const infrastructureBlueprint: MiniatureRecipe = (addPart) => {
  addPart(createBlueprintSheet());
  const buildings = [
    {
      height: 0.52,
      part: addPart(createServer([0, 0, 0], [0.34, 0.52, 0.36]), [-0.44, 0, 0.1]),
    },
    { height: 0.46, part: addPart(createDatabase([0, 0, 0], 0.18, 0.46), [0.06, 0, -0.12]) },
    {
      height: 0.36,
      part: addPart(
        [
          roundedBox([0.36, 0.36, 0.36], [0, 0, 0], colors.orange, { rounding: 0.05 }),
          roundedBox([0.2, 0.03, 0.02], [0, 0.05, 0.185], colors.white, { rounding: 0.006 }),
          roundedBox([0.13, 0.03, 0.02], [-0.03, -0.03, 0.185], colors.white, { rounding: 0.006 }),
        ],
        [0.5, 0, 0.14],
      ),
    },
  ];
  const scanLine = addPart([
    roundedBox([1.6, 0.02, 0.02], [0, 0, 0], colors.blueLight, { rounding: 0.008 }),
  ]);

  return (time) => {
    const progress = getCycleProgress(time, 0.17);
    const construction = clamp(progress * 1.5);
    scanLine.position.set(0, -0.5 + construction * 0.72, 0.5);
    setScale(scanLine, construction > 0.01 && construction < 1 ? 1 : 0);
    buildings.forEach(({ part, height }, index) => {
      const growth = smootherStep(clamp(construction * 1.8 - index * 0.35));
      part.scale.y = Math.max(0.001, growth * clamp((1 - progress) * 12));
      part.position.y = GROUND_Y + (height / 2) * part.scale.y;
    });
  };
};
