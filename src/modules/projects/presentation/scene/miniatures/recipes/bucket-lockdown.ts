import { clamp, lerp } from "@/shared/math/interpolation";
import { cylinder, ring, roundedBox } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createPadlockBody, createPadlockShackle } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { EasedValue, getCycleProgress, rampBetween, setScale } from "../motion";

const QUARTER_TURN = Math.PI / 2;
const PADLOCK_SCALE = 0.7;
const EXPOSURE_END = 0.38;
const files = [
  { x: -0.18, z: 0.02, color: colors.white },
  { x: 0.16, z: -0.1, color: colors.orange },
  { x: 0.02, z: 0.14, color: colors.blue },
];

/** O bucket fica exposto, o alarme pisca e um cadeado o fecha sozinho. */
export const bucketLockdown: MiniatureRecipe = (addPart) => {
  addPart([
    cylinder([0.52, 0.36, 0.74], [0, -0.18, 0], [0.28, 0.66, 0.36], { sides: 40 }),
    ring([0.52, 0.045], [0, 0.19, 0], colors.white, { turn: [QUARTER_TURN, 0, 0] }),
    cylinder([0.48, 0.48, 0.02], [0, 0.18, 0], colors.dark, { sides: 40 }),
    ring([0.455, 0.02], [0, -0.12, 0], [0.42, 0.85, 0.5], { turn: [QUARTER_TURN, 0, 0] }),
  ]);
  const documents = files.map(({ x, z, color }) => ({
    sheet: addPart(
      [
        roundedBox([0.2, 0.26, 0.03], [0, 0, 0], color, { rounding: 0.02 }),
        ...[0.05, 0].map((y) =>
          roundedBox([0.12, 0.018, 0.02], [0, y, 0.02], colors.dark, { rounding: 0.005 }),
        ),
      ],
      [x, 0.3, z],
    ),
    lift: new EasedValue(7.7),
  }));
  const padlock = addPart(createPadlockBody(), [0, -0.16, 0.56]);
  const shackle = addPart(createPadlockShackle(), [0, 0.09, 0.56]);
  const createRimLight = (color: typeof colors.redLight | typeof colors.greenLight) =>
    addPart([ring([0.62, 0.018], [0, 0, 0], color, { turn: [QUARTER_TURN, 0, 0] })], [0, 0.2, 0]);
  const alarm = createRimLight(colors.redLight);
  const safeSignal = createRimLight(colors.greenLight);

  return (time, deltaSeconds) => {
    const progress = getCycleProgress(time, 0.16);
    const isExposed = progress < EXPOSURE_END;
    const arrival = rampBetween(progress, 0.34, 0.48);
    const locking = rampBetween(progress, 0.5, 0.58);
    alarm.visible = isExposed && Math.sin(time * 9) > -0.3;
    safeSignal.visible = progress > 0.58;
    setScale(safeSignal, 1 + 0.25 * clamp((progress - 0.58) * 5));
    documents.forEach(({ sheet, lift }, index) => {
      const target = isExposed ? Math.abs(Math.sin(time * 1.5 + index * 2)) * 0.45 : 0;
      sheet.position.y = 0.22 + lift.follow(target, deltaSeconds) * (1 - arrival);
      sheet.rotation.z = Math.sin(time * 1.2 + index) * 0.15 * (1 - arrival);
    });

    const scale = PADLOCK_SCALE * arrival * clamp((1 - progress) * 14);
    setScale(padlock, scale);
    setScale(shackle, scale);
    padlock.position.y = lerp(0.5, -0.16, arrival);
    shackle.position.y = padlock.position.y + 0.175 + (1 - locking) * 0.09;
    shackle.rotation.y = (1 - locking) * 0.5;
  };
};
