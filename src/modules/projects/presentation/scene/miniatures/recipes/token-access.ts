import { clamp, lerp } from "@/shared/math/interpolation";
import { cylinder, plate, ring, roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { drawShieldOutline } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { getCycleProgress, rampBetween, setScale } from "../motion";

const VALIDATION_TIME = 0.46;
const roleLights = [colors.amberLight, colors.greenLight, colors.blueLight];

/** Um crachá entra no escudo, que confere o token e libera os papéis. */
export const tokenAccess: MiniatureRecipe = (addPart) => {
  const createShield = (depth: number, z: number, color: readonly [number, number, number]) =>
    addPart([plate(drawShieldOutline, { depth, bevel: 0.012, at: [0, 0, z], color })]);
  createShield(0.12, -0.06, [0.16, 0.34, 0.8]).scale.setScalar(1.42);
  createShield(0.05, 0.05, [0.22, 0.48, 1]).scale.setScalar(1.22);
  addPart([
    cylinder([0.13, 0.13, 0.05], [0, 0.1, 0.17], colors.dark, { turn: [Math.PI / 2, 0, 0] }),
    roundedBox([0.11, 0.28, 0.05], [0, -0.06, 0.17], colors.dark, { rounding: 0.02 }),
  ]);
  const token = addPart([
    roundedBox([0.34, 0.21, 0.03], [0, 0, 0], colors.white),
    roundedBox([0.09, 0.07, 0.01], [-0.08, 0.02, 0.02], colors.orange, { rounding: 0.008 }),
    roundedBox([0.24, 0.02, 0.01], [0, -0.06, 0.02], colors.gray, { rounding: 0.004 }),
  ]);
  const approval = addPart([ring([0.86, 0.016], [0, 0, 0], colors.greenLight)]);
  const roles = roleLights.map((color) =>
    addPart([sphere(0.05, [0, 0, 0], color), ring([0.085, 0.012], [0, 0, 0], color)]),
  );

  return (time) => {
    const progress = getCycleProgress(time, 0.2);
    const arrival = rampBetween(progress, 0.1, 0.4);
    const isValid = progress > VALIDATION_TIME;
    token.position.set(lerp(1, 0, arrival), lerp(-0.5, -0.02, arrival), lerp(0.6, 0.24, arrival));
    token.rotation.y = (1 - arrival) * 1.2;
    setScale(token, clamp(progress * 12) * (1 - rampBetween(progress, 0.42, 0.5)));

    const wave = clamp((progress - VALIDATION_TIME) * 3);
    approval.visible = isValid && wave < 1;
    approval.scale.setScalar(0.7 + wave * 0.5);
    roles.forEach((role, index) => {
      const angle = time * 0.6 + (index / roles.length) * 2 * Math.PI;
      role.position.set(
        Math.cos(angle) * 0.92,
        0.05 + Math.sin(angle) * 0.12,
        Math.sin(angle) * 0.55,
      );
      role.scale.setScalar(isValid ? 1.15 : 0.85);
    });
  };
};
