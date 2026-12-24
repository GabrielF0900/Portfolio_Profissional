import {
  DoubleSide,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  type IUniform,
  type Texture,
} from "three";
import { smoothStep } from "@/shared/math/interpolation";
import { createLightPlane } from "@/shared/three/station/light-plane";
import type { DetailTarget, StationFrame } from "@/shared/three/station/OrbitalStation";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import type { StationContext } from "@/shared/three/station/station-context";
import { recommendationLetterData } from "../../../infrastructure/recommendation-letter-data";
import letterFragment from "./shaders/letter.frag.glsl";
import letterGlow from "./shaders/letter-glow.chunk.glsl";

const WIDTH = 0.5;
const HEIGHT = 0.686;
const FOCUS_SPEED = 9;

const placements = {
  wide: { x: 1.02, y: 0.12, z: 0.12, scale: 1 },
  narrow: { x: 0.7, y: -0.06, z: 0.42, scale: 0.72 },
};

/** Folha levemente curva, com um canto levantado. */
function createSheetGeometry(): PlaneGeometry {
  const geometry = new PlaneGeometry(WIDTH, HEIGHT, 14, 18);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const curl = Math.max(0, x - 0.12) * Math.max(0, -y - 0.12) * 0.9;
    position.setZ(i, 0.2 * x * x + 0.022 * Math.sin(y * 5) + curl);
  }
  return geometry;
}

/** Carta de recomendação que flutua ao lado da bússola e abre com um clique. */
export class FloatingLetter {
  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;
  private focus = 0;

  constructor(
    context: StationContext,
    private readonly opacity: IUniform<number>,
    page: Texture,
  ) {
    this.object = new Mesh(
      createSheetGeometry(),
      new ShaderMaterial({
        uniforms: {
          uTime: context.uniforms.uTime,
          uLetterMap: { value: page },
          uOpacity: opacity,
          uHighlight: { value: 0 },
        },
        transparent: true,
        side: DoubleSide,
        vertexShader: planeVertex,
        fragmentShader: letterFragment,
      }),
    );
    this.object.renderOrder = 6.5;
    const glow = createLightPlane(context, {
      shape: letterGlow,
      color: [1, 0.6, 0.26],
      size: [1.15, 1.4],
      opacity,
      renderOrder: 4.5,
    });
    glow.position.z = -0.05;
    this.object.add(glow);
  }

  get target(): DetailTarget {
    return {
      id: recommendationLetterData.id,
      object: this.object,
      halfWidth: WIDTH / 2,
      halfHeight: HEIGHT / 2,
    };
  }

  update({ time, deltaSeconds, viewport, focusedDetail }: StationFrame): void {
    const isFocused = focusedDetail === recommendationLetterData.id;
    this.focus += (Number(isFocused) - this.focus) * (1 - Math.exp(-deltaSeconds * FOCUS_SPEED));
    this.object.material.uniforms.uHighlight.value = this.focus;

    const { x, y, z, scale } = viewport.isNarrow ? placements.narrow : placements.wide;
    this.object.position.set(x, y + Math.sin(time * 0.7) * 0.014, z + this.focus * 0.05);
    this.object.scale.setScalar(
      scale * (1 + this.focus * 0.05) * (0.8 + 0.2 * smoothStep(this.opacity.value * 1.4)),
    );
    this.object.rotation.set(
      Math.sin(time * 0.4) * 0.05 - 0.04,
      (-0.24 + Math.sin(time * 0.33) * 0.09) * (1 - this.focus * 0.7),
      -0.045 + Math.sin(time * 0.27) * 0.02,
    );
  }
}
