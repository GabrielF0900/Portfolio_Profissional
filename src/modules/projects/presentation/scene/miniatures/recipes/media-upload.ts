import { lerp, smoothStep } from "@/shared/math/interpolation";
import { cone, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createCloud } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { fadeAtEnds, getCycleProgress } from "../motion";

const photoColors = [colors.orange, colors.green, colors.violet];
const PYRAMID = { sides: 4, turn: [0, Math.PI / 4, 0] } as const;

/** Fotos sobem de um aparelho para a nuvem. */
export const mediaUpload: MiniatureRecipe = (addPart) => {
  addPart(createCloud([0, 0.44, 0], 1.25));
  addPart([
    roundedBox([0.9, 0.05, 0.5], [0, -0.66, 0], colors.dark),
    roundedBox([0.7, 0.015, 0.36], [0, -0.63, 0], colors.blueLight, { rounding: 0.006 }),
  ]);
  const photos = photoColors.map(([red, green, blue]) =>
    addPart([
      roundedBox([0.4, 0.31, 0.03], [0, 0, 0], colors.white),
      roundedBox(
        [0.35, 0.26, 0.02],
        [0, 0, 0.016],
        [red * 0.55 + 0.08, green * 0.55 + 0.08, blue * 0.55 + 0.08],
        { rounding: 0.01 },
      ),
      cone([0.11, 0.15], [-0.05, -0.04, 0.03], colors.white, PYRAMID),
      cone([0.08, 0.1], [0.08, -0.065, 0.035], colors.gray, PYRAMID),
      sphere(0.028, [0.11, 0.07, 0.03], colors.amberLight),
    ]),
  );

  return (time) =>
    photos.forEach((photo, index) => {
      const progress = getCycleProgress(time, 0.26, index / photos.length);
      photo.position.set(
        Math.sin(index * 2.1 + progress * 3) * 0.24 * (1 - progress),
        lerp(-0.55, 0.42, smoothStep(progress)),
        0.3 - progress * 0.3,
      );
      photo.rotation.set(-0.15, Math.sin(time + index) * 0.3, Math.sin(time * 0.8 + index * 2) * 0.1);
      photo.scale.setScalar(Math.max(0.001, fadeAtEnds(progress, 7, 5)));
    });
};
