import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { roundedBox, sphere } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import { createServer } from "../miniature-parts";
import type { MiniatureRecipe } from "../miniature-recipe";
import { EasedValue, getCycleProgress, rampBetween } from "../motion";

const SERVER_SIZE = [0.28, 0.52, 0.3] as const;
const GROUND_Y = -0.53;
/** Os dois últimos servidores só entram quando a demanda cresce. */
const serverPlans = [
  { x: -0.64, isExtra: false },
  { x: 0.64, isExtra: false },
  { x: -0.3, isExtra: true },
  { x: 0.3, isExtra: true },
];
const FAILING_SERVER = 0;

/** O balanceador divide o tráfego. O cluster cresce, um servidor cai e volta. */
export const selfHealingCluster: MiniatureRecipe = (addPart) => {
  addPart([
    roundedBox([0.78, 0.05, 0.74], [-0.48, -0.56, 0], [0.14, 0.34, 0.62]),
    roundedBox([0.78, 0.05, 0.74], [0.48, -0.56, 0], [0.14, 0.34, 0.62]),
    roundedBox([0.36, 0.16, 0.26], [0, 0.56, 0], colors.orange, { rounding: 0.05 }),
    roundedBox([0.22, 0.03, 0.02], [0, 0.56, 0.135], colors.white, { rounding: 0.008 }),
  ]);
  const servers = serverPlans.map(({ x, isExtra }) => {
    const curve = new CatmullRomCurve3([
      new Vector3(0, 0.48, 0),
      new Vector3(x * 0.6, 0.28, 0),
      new Vector3(x, 0.02, 0),
    ]);
    return {
      isExtra,
      curve,
      body: addPart(createServer([0, 0, 0], SERVER_SIZE), [x, -0.27, 0]),
      cable: addPart([{ geometry: new TubeGeometry(curve, 20, 0.01, 6), color: [0.5, 1.2, 2.2] }]),
      request: addPart([sphere(0.036, [0, 0, 0], colors.amberLight)]),
      presence: new EasedValue(5.7, isExtra ? 0 : 1),
    };
  });
  const failureLight = addPart([sphere(0.06, [0, 0, 0], colors.redLight)], [-0.64, 0.1, 0.12]);

  return (time, deltaSeconds) => {
    const progress = getCycleProgress(time, 0.115);
    const hasFailure = progress > 0.68 && progress < 0.82;
    const growth = rampBetween(progress, 0.2, 0.28) * (1 - rampBetween(progress, 0.93, 0.98));
    servers.forEach(({ isExtra, curve, body, cable, request, presence }, index) => {
      const isDown = hasFailure && index === FAILING_SERVER;
      const size = presence.follow(isExtra ? growth : Number(!isDown), deltaSeconds);
      body.scale.y = Math.max(0.001, size);
      body.position.y = GROUND_Y + (SERVER_SIZE[1] / 2) * size;
      cable.visible = size > 0.5;
      request.visible = size > 0.6;
      curve.getPoint(getCycleProgress(time, 0.75, index * 0.25), request.position);
    });
    failureLight.visible = hasFailure && Math.sin(time * 12) > 0;
  };
};
