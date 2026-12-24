import { Group, Mesh, Vector3 } from "three";
import { lerp } from "@/shared/math/interpolation";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { mergeColoredGeometries, type ColoredPart } from "@/shared/three/merge-colored-geometries";
import { createLimbGeometry, createRodGeometry, type Point3 } from "../solid/rod-geometry";
import { createSolidMaterial } from "../solid/solid-material";
import { FISHER_X, SHIRT, SKIN } from "./hull-geometry";
import fishingRodVertex from "./shaders/fishing-rod.vert.glsl";

const ROD_SEGMENTS = 14;
const RESTING_BEND = 0.02;

function getRodPoint(progress: number): Point3 {
  return [-0.1 - 1.75 * progress, -0.12 + 0.95 * progress - 0.3 * progress * progress, 0.02];
}

function createParts(): ColoredPart[] {
  const rod = Array.from({ length: ROD_SEGMENTS }, (_, i): ColoredPart => {
    const start = i / ROD_SEGMENTS;
    const end = (i + 1) / ROD_SEGMENTS;
    return {
      geometry: createRodGeometry(
        getRodPoint(start),
        getRodPoint(end),
        lerp(0.016, 0.004, start),
        lerp(0.016, 0.004, end),
      ),
      color: [0.4, 0.25, 0.12],
    };
  });
  return [
    { geometry: createLimbGeometry([0, 0, 0.11], [-0.15, -0.11, 0.12], 0.032), color: SHIRT },
    { geometry: createLimbGeometry([-0.15, -0.11, 0.12], [-0.31, -0.05, 0.04], 0.026), color: SKIN },
    { geometry: createLimbGeometry([0, 0, -0.11], [-0.12, -0.13, -0.1], 0.032), color: SHIRT },
    { geometry: createLimbGeometry([-0.12, -0.13, -0.1], [-0.24, -0.09, 0.01], 0.026), color: SKIN },
    ...rod,
  ];
}

/** Braços e vara, que se inclinam e se curvam juntos. */
export class FishingRod {
  readonly object = new Group();
  private readonly bend = { value: RESTING_BEND };

  constructor(uniforms: SalvadorUniforms) {
    this.object.position.set(FISHER_X - 0.03, 1.06, 0);
    this.object.add(
      new Mesh(
        mergeColoredGeometries(createParts()),
        createSolidMaterial(uniforms, {
          vertexShader: fishingRodVertex,
          uniforms: { uBend: this.bend },
        }),
      ),
    );
  }

  set tilt(radians: number) {
    this.object.rotation.z = radians;
  }

  bendTowards(target: number, deltaSeconds: number): void {
    this.bend.value += (target - this.bend.value) * (1 - Math.exp(-deltaSeconds * 9));
  }

  /** Ponta da vara na cena, com a mesma curva aplicada pelo shader. */
  getTip(target: Vector3): Vector3 {
    const [x, y, z] = getRodPoint(1);
    const reach = Math.max(-x - 0.4, 0);
    const curve = this.bend.value * reach * reach;
    return this.object.localToWorld(target.set(x + curve * 0.35, y - curve, z));
  }
}
