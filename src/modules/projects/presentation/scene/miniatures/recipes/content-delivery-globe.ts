import { QuadraticBezierCurve3, TubeGeometry, Vector3 } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import { cylinder, ring, sphere, type Point3 } from "@/shared/three/station/solid-shapes";
import { miniatureColors as colors } from "../miniature-colors";
import type { MiniatureRecipe } from "../miniature-recipe";
import { setScale } from "../motion";

const QUARTER_TURN = Math.PI / 2;
const GRID_RADIUS = 0.605;
const gridLight = [0.5, 1.1, 2] as const;
const ORIGIN: Point3 = [0.02, 0.08, 0.74];
const edgeDirections: readonly Point3[] = [
  [-0.2, 0.5, 0.55],
  [0.55, 0.25, 0.45],
  [-0.62, 0.05, 0.4],
  [0.35, -0.45, 0.5],
  [-0.35, -0.42, 0.52],
  [0.7, -0.15, -0.05],
];
/** Depois da entrega, o ponto de borda brilha antes da próxima viagem. */
const CYCLE_LENGTH = 1.5;

/** De um bucket central, o conteúdo segue para pontos espalhados pelo globo. */
export const contentDeliveryGlobe: MiniatureRecipe = (addPart) => {
  addPart([
    sphere(0.6, [0, 0, 0], [0.1, 0.26, 0.62]),
    ...[-0.5, 0, 0.5].map((latitude) =>
      ring(
        [Math.cos(latitude) * GRID_RADIUS, 0.006],
        [0, Math.sin(latitude) * GRID_RADIUS, 0],
        gridLight,
        { turn: [QUARTER_TURN, 0, 0] },
      ),
    ),
    ...[0, 1, 2, 3].map((index) =>
      ring([GRID_RADIUS, 0.006], [0, 0, 0], gridLight, { turn: [0, (index * Math.PI) / 4, 0] }),
    ),
  ]);
  const bucket = addPart(
    [
      cylinder([0.1, 0.075, 0.15], [0, 0, 0], colors.orange, { sides: 24 }),
      ring([0.1, 0.014], [0, 0.075, 0], colors.white, { turn: [QUARTER_TURN, 0, 0] }),
    ],
    ORIGIN,
  );

  const origin = new Vector3(...ORIGIN);
  const deliveries = edgeDirections.map((direction) => {
    const edge = new Vector3(...direction).setLength(0.63);
    const summit = origin.clone().add(edge).multiplyScalar(0.5).setLength(0.98);
    const curve = new QuadraticBezierCurve3(origin, summit, edge);
    addPart([
      { geometry: new TubeGeometry(curve, 24, 0.007, 6), color: [0.5, 1.3, 2.4] },
      sphere(0.035, edge.toArray(), colors.greenLight),
    ]);
    const content = addPart([sphere(0.034, [0, 0, 0], colors.amberLight)]);
    const halo = addPart([ring([0.075, 0.01], [0, 0, 0], colors.greenLight)], edge.toArray());
    halo.lookAt(edge.clone().multiplyScalar(5));
    return { curve, content, halo };
  });

  return (time) => {
    deliveries.forEach(({ curve, content, halo }, index) => {
      const progress = (time * 0.5 + index * 0.17) % CYCLE_LENGTH;
      const hasArrived = progress >= 1;
      setScale(content, hasArrived ? 0 : 1);
      curve.getPoint(smoothStep(progress), content.position);
      setScale(halo, hasArrived ? 0.5 + clamp((progress - 1) * 2.2) * 1.2 : 0.6);
    });
    bucket.position.y = ORIGIN[1] + Math.sin(time * 2) * 0.012;
  };
};
