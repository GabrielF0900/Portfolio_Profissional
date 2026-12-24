import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import { cone, cylinder, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createCheckMark } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress, setScale } from "../motion";

/** Tarefas com a cor da prioridade no fim da linha. */
const tasks = [
  { width: 0.44, priority: colors.redLight },
  { width: 0.36, priority: colors.amberLight },
  { width: 0.48, priority: colors.greenLight },
  { width: 0.3, priority: colors.blueLight },
];
const LINE_SPACING = 0.26;

function createClipboard() {
  return [
    roundedBox([1.06, 1.36, 0.08], [0, -0.02, -0.04], [0.42, 0.28, 0.2], { rounding: 0.06 }),
    roundedBox([0.92, 1.16, 0.03], [0, -0.07, 0.02], colors.white, { rounding: 0.02 }),
    roundedBox([0.38, 0.12, 0.08], [0, 0.63, 0.03], colors.gray),
    ...tasks.flatMap(({ width, priority }, index) => {
      const y = 0.32 - index * LINE_SPACING;
      return [
        roundedBox([0.15, 0.15, 0.02], [-0.32, y, 0.045], [0.26, 0.34, 0.56], { rounding: 0.02 }),
        roundedBox([width, 0.05, 0.015], [-0.16 + width / 2, y, 0.042], [0.3, 0.38, 0.58], {
          rounding: 0.015,
        }),
        sphere(0.03, [0.38, y, 0.045], priority, { stretch: [1, 1, 0.4] }),
      ];
    }),
  ];
}

/** Um lápis desce pela lista e marca cada tarefa. */
export const taskChecklist: MiniatureRecipe = (addPart) => {
  addPart(createClipboard());
  const checkMarks = tasks.map((_, index) =>
    addPart(createCheckMark(0.2, [0, 0, 0], [0.12, 1.25, 0.55]), [
      -0.33,
      0.33 - index * LINE_SPACING,
      0.075,
    ]),
  );
  const pencil = addPart([
    cylinder([0.045, 0.045, 0.52], [0, 0.34, 0], colors.orange, { sides: 6 }),
    cone([0.045, 0.12], [0, 0.02, 0], [0.9, 0.76, 0.56], { sides: 6, turn: [Math.PI, 0, 0] }),
    cylinder([0.045, 0.045, 0.08], [0, 0.63, 0], colors.red, { sides: 6 }),
  ]);
  pencil.rotation.set(0.35, 0, -0.55);

  return (time) => {
    const progress = getCycleProgress(time, 0.17);
    const line = progress * 5.2;
    const task = Math.min(tasks.length - 1, Math.floor(line));
    const taskProgress = clamp(line - task);
    checkMarks.forEach((checkMark, index) => {
      const drawing = smootherStep(clamp((line - index - 0.35) * 3));
      setScale(checkMark, drawing * clamp((1 - progress) * 14));
    });
    const pencilLine = lerp(Math.max(0, task - 1), task, smootherStep(taskProgress * 3));
    const wiggle = Math.sin(clamp(taskProgress * 3 - 1) * 2 * Math.PI) * 0.05;
    pencil.position.set(-0.3 + wiggle, 0.31 - pencilLine * LINE_SPACING, 0.13);
  };
};
