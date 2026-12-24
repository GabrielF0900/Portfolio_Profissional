import { clamp, smootherStep } from "@/shared/math/interpolation";
import {
  cone,
  cylinder,
  ring,
  roundedBox,
  sphere,
  tube,
  type Point3,
} from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress, rampBetween, setScale } from "../motion";

const CAP_Y = 0.16;
/** As cinco etapas do TCC, em um arco embaixo dos livros. */
const milestonePoints = [0, 1, 2, 3, 4].map((step): Point3 => {
  const angle = Math.PI * (1.16 + step * 0.17);
  return [Math.cos(angle) * 0.98, Math.sin(angle) * 0.72 + 0.06, 0.34];
});

/** Cinco etapas se acendem até o capelo da formatura subir. */
export const graduationMilestones: MiniatureRecipe = (addPart) => {
  const cap = addPart(
    [
      roundedBox([0.92, 0.045, 0.92], [0, 0.14, 0], [0.14, 0.2, 0.44], {
        rounding: 0.015,
        turn: [0, Math.PI / 4, 0],
      }),
      cylinder([0.3, 0.34, 0.24], [0, 0, 0], [0.1, 0.15, 0.34], { sides: 32 }),
      sphere(0.035, [0, 0.18, 0], colors.amberLight),
      tube(
        [
          [0, 0.175, 0],
          [0.34, 0.18, 0.16],
          [0.5, 0.12, 0.24],
          [0.51, -0.12, 0.25],
        ],
        0.013,
        colors.orange,
      ),
      cone([0.05, 0.16], [0.51, -0.19, 0.25], colors.orange, { sides: 12 }),
    ],
    [0, CAP_Y, 0],
  );
  addPart([
    roundedBox([0.92, 0.12, 0.62], [0, -0.26, 0], [0.6, 0.2, 0.24]),
    roundedBox([0.86, 0.085, 0.6], [0.02, -0.26, 0.02], colors.white, { rounding: 0.01 }),
    roundedBox([0.8, 0.12, 0.56], [0.03, -0.39, 0], colors.blue),
    roundedBox([0.75, 0.085, 0.54], [0.05, -0.39, 0.02], colors.white, { rounding: 0.01 }),
    tube(milestonePoints, 0.01, [0.4, 0.8, 1.6]),
    ...milestonePoints.map((point) => sphere(0.062, point, [0.22, 0.3, 0.52])),
  ]);
  const completedMilestones = milestonePoints.map((point) =>
    addPart(
      [
        sphere(0.07, [0, 0, 0], colors.greenLight),
        ring([0.105, 0.012], [0, 0, 0], colors.greenLight),
      ],
      point,
    ),
  );

  return (time) => {
    const progress = getCycleProgress(time, 0.17);
    completedMilestones.forEach((milestone, index) =>
      setScale(
        milestone,
        smootherStep(progress * 7 - index * 1.1) * clamp((1 - progress) * 14),
      ),
    );
    const celebration = rampBetween(progress, 0.8, 0.88) * (1 - rampBetween(progress, 0.92, 0.99));
    cap.position.y = CAP_Y + Math.sin(time * 1.1) * 0.02 + celebration * 0.22;
    cap.rotation.y = Math.sin(time * 0.5) * 0.35 + celebration * 0.5;
  };
};
