import { clamp, lerp, smootherStep } from "@/shared/math/interpolation";
import { ring, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createPadlockBody, createPadlockShackle } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress, rampBetween, setScale } from "../motion";

const PADLOCK_SCALE = 0.82;
const SHACKLE_Y = -0.09;

/** A senha é digitada, a chave entra e o cadeado abre. */
export const loginUnlock: MiniatureRecipe = (addPart) => {
  const loginCard = addPart(
    [
      roundedBox([1.06, 0.7, 0.06], [0, 0, 0], colors.white, { rounding: 0.06 }),
      roundedBox([0.34, 0.46, 0.02], [-0.3, -0.02, 0.035], [0.2, 0.38, 0.8]),
      sphere(0.085, [-0.3, 0.07, 0.05], colors.white, { stretch: [1, 1, 0.4] }),
      sphere(0.14, [-0.3, -0.15, 0.05], colors.white, { stretch: [1, 0.62, 0.35] }),
      roundedBox([0.4, 0.05, 0.02], [0.2, 0.16, 0.035], [0.24, 0.34, 0.62], { rounding: 0.015 }),
      roundedBox([0.3, 0.05, 0.02], [0.15, 0.05, 0.035], colors.gray, { rounding: 0.015 }),
    ],
    [-0.12, 0.16, 0],
  );
  const passwordDots = [0, 1, 2, 3].map((index) =>
    addPart([sphere(0.036, [0, 0, 0], colors.amberLight)], [-0.03 + index * 0.115, 0.01, 0.05]),
  );
  const padlock = addPart(createPadlockBody(), [0.42, -0.34, 0.26]);
  const shackle = addPart(createPadlockShackle(), [0.42, SHACKLE_Y, 0.26]);
  padlock.scale.setScalar(PADLOCK_SCALE);
  shackle.scale.setScalar(PADLOCK_SCALE);
  const key = addPart([
    ring([0.12, 0.035], [-0.34, 0, 0], colors.orange),
    roundedBox([0.42, 0.05, 0.045], [-0.03, 0, 0], colors.orange, { rounding: 0.015 }),
    roundedBox([0.04, 0.11, 0.045], [0.12, -0.06, 0], colors.orange, { rounding: 0.01 }),
    roundedBox([0.04, 0.09, 0.045], [0.04, -0.05, 0], colors.orange, { rounding: 0.01 }),
  ]);

  return (time) => {
    const progress = getCycleProgress(time, 0.18);
    const keyEntry = rampBetween(progress, 0.36, 0.52);
    const keyTurn = rampBetween(progress, 0.54, 0.64);
    const opening = rampBetween(progress, 0.64, 0.72) * (1 - rampBetween(progress, 0.93, 0.99));
    passwordDots.forEach((dot, index) =>
      setScale(dot, smootherStep(progress * 14 - index * 0.9) * clamp((1 - progress) * 14)),
    );
    key.position.set(lerp(-0.5, 0.16, keyEntry), -0.31, 0.42);
    key.rotation.x = keyTurn * (Math.PI / 2);
    setScale(key, clamp((progress - 0.28) * 9) * (1 - clamp((progress - 0.86) * 12)));
    shackle.position.y = SHACKLE_Y + 0.13 * opening;
    shackle.rotation.y = opening * 0.6;
    loginCard.rotation.y = Math.sin(time * 0.7) * 0.06;
  };
};
