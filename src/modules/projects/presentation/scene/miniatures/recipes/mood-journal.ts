import { smootherStep } from "@/shared/math/interpolation";
import { plate, ring, roundedBox } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { drawHeartOutline } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress } from "../motion";

const PAGE_TILT = 0.07;
const HEART_AT = [-0.2, 0.26, 0.05] as const;
/** Uma barra para cada dia da semana. */
const dayColors = [
  colors.red,
  colors.orange,
  colors.green,
  colors.blue,
  colors.violet,
  colors.green,
  colors.orange,
];

/** Dois tempos do coração, o segundo mais fraco. */
function getHeartbeat(progress: number): number {
  return Math.exp(-progress * 9) + 0.6 * Math.exp(-Math.abs(progress - 0.26) * 22);
}

/** Um coração bate sobre o diário, e as barras mostram o humor da semana. */
export const moodJournal: MiniatureRecipe = (addPart) => {
  addPart([
    roundedBox([0.74, 0.05, 0.9], [-0.37, -0.5, 0.05], colors.white, {
      rounding: 0.02,
      turn: [0, 0, PAGE_TILT],
    }),
    roundedBox([0.74, 0.05, 0.9], [0.37, -0.5, 0.05], colors.white, {
      rounding: 0.02,
      turn: [0, 0, -PAGE_TILT],
    }),
    roundedBox([1.58, 0.05, 0.98], [0, -0.57, 0.05], colors.violet, { rounding: 0.02 }),
    ...[0, 1, 2, 3].map((line) =>
      roundedBox([0.44, 0.012, 0.025], [-0.38, -0.465, -0.18 + line * 0.16], colors.gray, {
        rounding: 0.004,
        turn: [0, 0, PAGE_TILT],
      }),
    ),
  ]);
  const days = dayColors.map((color, index) =>
    addPart(
      [roundedBox([0.062, 1, 0.062], [0, 0.5, 0], color, { rounding: 0.02 })],
      [0.12 + index * 0.085, -0.49, 0.05],
    ),
  );
  const heart = addPart(
    [
      plate(drawHeartOutline, {
        depth: 0.14,
        bevel: 0.012,
        at: [0, 0, -0.07],
        color: [1, 0.34, 0.46],
      }),
    ],
    HEART_AT,
  );
  const waves = [0, 1].map(() =>
    addPart([ring([0.42, 0.01], [0, 0, 0], [2.2, 0.8, 1.1])], HEART_AT),
  );

  return (time) => {
    heart.scale.setScalar(0.92 + 0.13 * getHeartbeat(getCycleProgress(time, 1.05)));
    heart.rotation.y = Math.sin(time * 0.7) * 0.4;
    waves.forEach((wave, index) => {
      const progress = getCycleProgress(time, 0.52, index * 0.5);
      wave.scale.setScalar(0.75 + progress * 0.7);
      wave.visible = progress < 0.75;
    });
    days.forEach((day, index) => {
      const mood = 0.14 + 0.26 * (0.5 + 0.5 * Math.sin(time * 0.9 + index * 1.1));
      day.scale.y = mood * smootherStep(time * 1.4 - index * 0.16) + 0.01;
    });
  };
};
