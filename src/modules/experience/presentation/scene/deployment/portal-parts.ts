import { BoxGeometry, CylinderGeometry, TorusGeometry } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import { PORTAL_HEIGHT, PORTAL_TURN } from "./portal-layout";

const { steel, mediumSteel, darkSteel, cyanLight } = stationColors;

/** Aro, travas e pedestal de um portal. */
export function createPortalParts(x: number): ColoredPart[] {
  const placeOnPortal = <G extends TorusGeometry | BoxGeometry>(geometry: G) =>
    placed(rotated(geometry, 0, PORTAL_TURN), x, PORTAL_HEIGHT, 0);

  const clamps = Array.from({ length: 8 }, (_, i): ColoredPart => {
    const angle = (i * Math.PI) / 4 + Math.PI / 8;
    const block = rotated(new BoxGeometry(0.04, 0.05, 0.064), 0, 0, angle);
    placed(block, Math.cos(angle) * 0.222, Math.sin(angle) * 0.222, 0);
    return { geometry: placeOnPortal(block), color: [0.36, 0.42, 0.55] };
  });
  const baseLight = rotated(new TorusGeometry(0.132, 0.005, 6, 48), Math.PI / 2);

  return [
    { geometry: placeOnPortal(new TorusGeometry(0.215, 0.026, 16, 72)), color: steel },
    { geometry: placeOnPortal(new TorusGeometry(0.186, 0.007, 8, 56)), color: cyanLight },
    ...clamps,
    { geometry: placed(new CylinderGeometry(0.018, 0.03, 0.13, 10), x, -0.2, 0), color: darkSteel },
    {
      geometry: placed(new CylinderGeometry(0.13, 0.15, 0.03, 32), x, -0.275, 0),
      color: mediumSteel,
    },
    { geometry: placed(baseLight, x, -0.259, 0), color: cyanLight },
  ];
}

/** Três arcos de luz que giram por fora do portal. */
export function createSpinningArcParts(color: Rgb): ColoredPart[] {
  const brightColor = color.map((channel) => channel * 1.9) as unknown as Rgb;
  return Array.from({ length: 3 }, (_, i) => ({
    geometry: rotated(
      new TorusGeometry(0.262, 0.0065, 8, 24, 1.25),
      0,
      0,
      (i * 2 * Math.PI) / 3,
    ),
    color: brightColor,
  }));
}

/** Contêiner azul, com ripas nos lados e cantoneiras claras. */
export function createContainerParts(): ColoredPart[] {
  const slats: ColoredPart[] = [];
  for (let i = 0; i < 9; i++) {
    for (const z of [-0.068, 0.068]) {
      slats.push({
        geometry: placed(new BoxGeometry(0.01, 0.134, 0.008), -0.112 + i * 0.028, 0, z),
        color: [0.2, 0.56, 1],
      });
    }
  }
  const edges: ColoredPart[] = [];
  for (const y of [-0.075, 0.075]) {
    for (const z of [-0.065, 0.065]) {
      edges.push({
        geometry: placed(new BoxGeometry(0.258, 0.012, 0.012), 0, y, z),
        color: [0.78, 0.86, 0.96],
      });
    }
  }
  return [
    { geometry: new BoxGeometry(0.25, 0.15, 0.13), color: [0.12, 0.42, 0.86] },
    ...slats,
    ...edges,
  ];
}
