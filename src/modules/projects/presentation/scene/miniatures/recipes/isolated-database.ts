import { CatmullRomCurve3, Vector3 } from "three";
import { lerp, smoothStep } from "@/shared/math/interpolation";
import { ring, roundedBox, sphere, tube, type Point3 } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createDatabase, createServer } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { fadeAtEnds, getCycleProgress, setScale } from "../motion";

const cable: readonly Point3[] = [
  [-0.32, -0.4, 0.16],
  [0, -0.47, 0.22],
  [0.3, -0.4, 0.12],
];
const domeRibs = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];

/** A aplicação conversa com o banco. Quem vem de fora bate na proteção e volta. */
export const isolatedDatabase: MiniatureRecipe = (addPart) => {
  addPart([
    roundedBox([0.76, 0.05, 0.8], [-0.54, -0.52, 0], [0.14, 0.36, 0.56]),
    roundedBox([0.76, 0.05, 0.8], [0.54, -0.52, 0], [0.13, 0.44, 0.32]),
    ...createServer([-0.54, -0.16, 0], [0.46, 0.62, 0.4]),
    ...createDatabase([0.54, -0.18, 0], 0.25, 0.56),
    tube(cable, 0.028, colors.gray, 24),
  ]);
  const messages = [0, 1].map(() => addPart([sphere(0.052, [0, 0, 0], colors.amberLight)]));
  const protection = addPart(
    [
      ...domeRibs.map((turn) =>
        ring([0.4, 0.014], [0, 0, 0], colors.greenLight, { arc: Math.PI, turn: [0, turn, 0] }),
      ),
      ring([0.4, 0.022], [0, 0, 0], colors.greenLight, { turn: [Math.PI / 2, 0, 0] }),
    ],
    [0.54, -0.48, 0],
  );
  protection.scale.y = 2;
  const intruder = addPart([sphere(0.07, [0, 0, 0], colors.redLight)]);
  const curve = new CatmullRomCurve3(cable.map((point) => new Vector3(...point)));

  return (time) => {
    messages.forEach((message, index) => {
      const progress = getCycleProgress(time, 0.42, index * 0.5);
      curve.getPoint(index === 0 ? progress : 1 - progress, message.position);
    });
    protection.rotation.y = time * 0.35;

    const progress = getCycleProgress(time, 0.3);
    const approach =
      progress < 0.5 ? smoothStep(progress * 2) : 1 - smoothStep((progress - 0.5) * 2);
    intruder.position.set(lerp(1.1, 0.72, approach), lerp(0.75, 0.26, approach), 0.2);
    setScale(intruder, fadeAtEnds(progress, 8));
  };
};
