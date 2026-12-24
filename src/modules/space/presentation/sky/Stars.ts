import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";
import { createSeededRandom } from "@/shared/math/seeded-random";
import type { SpaceUniforms } from "../space-uniforms";
import type { SkyUniforms } from "./sky-uniforms";
import starsFragment from "./shaders/stars.frag.glsl";
import starsVertex from "./shaders/stars.vert.glsl";

type Color = readonly [number, number, number];

const SKY_RADIUS = 60;
const GALACTIC_AXIS = new Vector3(0.35, 0.86, -0.36).normalize();
const WARM: Color = [1, 0.76, 0.52];
const COOL: Color = [0.66, 0.8, 1];
const NEUTRAL: Color = [1, 1, 1];

function pickColor(value: number): Color {
  if (value < 0.14) return WARM;
  return value < 0.5 ? COOL : NEUTRAL;
}

function createStarsGeometry(count: number): BufferGeometry {
  const random = createSeededRandom(4);
  const positions: number[] = [];
  const colors: number[] = [];
  const sizes: number[] = [];

  for (let i = 0; i < count; i++) {
    const direction = new Vector3(
      random() * 2 - 1,
      random() * 2 - 1,
      random() * 2 - 1,
    ).normalize();
    /* três em cada cinco estrelas se juntam na faixa da galáxia */
    if (i % 5 < 3) {
      const height = direction.dot(GALACTIC_AXIS);
      direction.addScaledVector(GALACTIC_AXIS, -height * (0.78 + random() * 0.2)).normalize();
    }
    positions.push(...direction.multiplyScalar(SKY_RADIUS).toArray());

    const brightness = Math.pow(random(), 7);
    colors.push(...pickColor(random()).map((channel) => channel * (0.34 + brightness * 0.9)));
    sizes.push(1.25 + brightness * 3.2);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new Float32BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new Float32BufferAttribute(sizes, 1));
  return geometry;
}

export class Stars {
  readonly object: Points<BufferGeometry, ShaderMaterial>;

  constructor(uniforms: SpaceUniforms, sky: SkyUniforms, isCompact: boolean) {
    this.object = new Points(
      createStarsGeometry(isCompact ? 3600 : 9000),
      new ShaderMaterial({
        uniforms: {
          uTime: uniforms.uTime,
          uSkyRotation: sky.uSkyRotation,
          uPixelScale: { value: 1 },
          uIntensity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: starsVertex,
        fragmentShader: starsFragment,
      }),
    );
    this.object.frustumCulled = false;
  }

  set intensity(value: number) {
    this.object.material.uniforms.uIntensity.value = value;
  }

  set pixelScale(value: number) {
    this.object.material.uniforms.uPixelScale.value = value;
  }
}
