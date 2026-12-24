import { SphereGeometry, TorusGeometry, type ShaderMaterial } from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createMetalMesh, type SolidMesh } from "@/shared/three/station/metal";

export interface CoreRing {
  mesh: SolidMesh;
  /** Voltas por segundo, em radianos. O sinal dá o sentido. */
  speed: number;
}

interface CoreRingShape {
  radius: number;
  thickness: number;
  speed: number;
  color: Rgb;
}

const ringShapes: readonly CoreRingShape[] = [
  { radius: 0.62, thickness: 0.011, speed: 0.5, color: [0.5, 1.2, 2.2] },
  { radius: 0.74, thickness: 0.008, speed: -0.36, color: [2.1, 1.1, 0.42] },
  { radius: 0.86, thickness: 0.007, speed: 0.26, color: [0.5, 1, 2] },
];
const ARCS = 3;
const ARC_LENGTH = 1.55;

function createRingParts({ radius, thickness, color }: CoreRingShape): ColoredPart[] {
  return Array.from({ length: ARCS }, (_, index) => {
    const angle = (index * Math.PI * 2) / ARCS;
    return [
      { geometry: new TorusGeometry(radius, thickness, 8, 48, ARC_LENGTH).rotateZ(angle), color },
      {
        geometry: new SphereGeometry(thickness * 2.6, 12, 10).translate(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          0,
        ),
        color,
      },
    ];
  }).flat();
}

/** Três anéis abertos que giram em volta do núcleo, cada um em um plano. */
export function createCoreRings(material: ShaderMaterial): CoreRing[] {
  return ringShapes.map((shape) => ({
    mesh: createMetalMesh(createRingParts(shape), material),
    speed: shape.speed,
  }));
}
