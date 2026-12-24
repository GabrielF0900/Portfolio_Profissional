import { ExtrudeGeometry, Group, Shape, type IUniform, type ShaderMaterial } from "three";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createMetalMaterial, createMetalMesh } from "@/shared/three/station/metal";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";
import { createTubeThrough } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import type { StationContext } from "@/shared/three/station/station-context";
import type { Achievement } from "./Achievement";
import shieldGlow from "./shaders/shield-glow.chunk.glsl";
import shieldWaves from "./shaders/shield-waves.chunk.glsl";

const DEPTH = 0.05;
/** Além deste ponto fica a face azul. Antes dele, a borda de aço. */
const FACE_DEPTH = 0.036;
const HEIGHT = 0.05;
const CHECK_COLOR = [0.7, 2, 1.4] as const;

function createShieldGeometry(): ExtrudeGeometry {
  const outline = new Shape();
  outline.moveTo(0, 0.27);
  outline.quadraticCurveTo(0.1, 0.2, 0.22, 0.195);
  outline.quadraticCurveTo(0.235, -0.11, 0, -0.25);
  outline.quadraticCurveTo(-0.235, -0.11, -0.22, 0.195);
  outline.quadraticCurveTo(-0.1, 0.2, 0, 0.27);
  const geometry = new ExtrudeGeometry(outline, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geometry.translate(0, 0, -DEPTH / 2);
  return geometry;
}

/** Escudo com o sinal de aprovado: a revisão técnica aumentou a qualidade. */
export class QualityShield implements Achievement {
  readonly object = new Group();
  private readonly checkMark;

  constructor(context: StationContext, metal: ShaderMaterial, opacity: IUniform<number>) {
    this.checkMark = createMetalMesh(
      [
        {
          geometry: createTubeThrough(
            [[-0.09, 0, 0.056], [-0.058, -0.034, 0.056], [-0.026, -0.066, 0.056]],
            0.017,
            12,
          ),
          color: CHECK_COLOR,
        },
        {
          geometry: createTubeThrough(
            [[-0.026, -0.066, 0.056], [0.036, 0.012, 0.056], [0.1, 0.088, 0.056]],
            0.017,
            12,
          ),
          color: CHECK_COLOR,
        },
      ],
      metal,
    );
    const waves = createLightPlane(context, {
      shape: shieldWaves,
      color: [0.35, 1, 0.78],
      size: [0.95, 0.95],
      opacity,
      renderOrder: 3.3,
    });
    waves.position.z = -0.05;
    this.object.add(
      createMetalMesh(
        [
          {
            geometry: createShieldGeometry(),
            color: (_x, _y, z) =>
              Math.abs(z) > FACE_DEPTH ? [0.08, 0.28, 0.9] : stationColors.steel,
          },
        ],
        createMetalMaterial(context, opacity, { glow: shieldGlow }),
      ),
      this.checkMark,
      waves,
    );
  }

  update({ time, prefersReducedMotion }: StationFrame): void {
    this.object.rotation.y = Math.sin(time * 0.5 + 1) * 0.34;
    this.object.position.y = HEIGHT + Math.sin(time * 0.7 + 2) * 0.012;
    const pulse = prefersReducedMotion ? 0 : 0.1 * Math.exp(-(time % 5) * 3);
    this.checkMark.scale.setScalar(1 + pulse);
  }
}
