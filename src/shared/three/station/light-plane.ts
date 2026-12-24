import { Color, Mesh, PlaneGeometry, ShaderMaterial, type IUniform } from "three";
import { additiveMaterialOptions } from "../additive-material-options";
import type { Rgb } from "../merge-colored-geometries";
import lightPlaneChunk from "./shaders/light-plane.chunk.glsl";
import lightPlaneFragment from "./shaders/light-plane.frag.glsl";
import planeVertex from "./shaders/plane.vert.glsl";
import type { StationContext } from "./station-context";

/** Longe o bastante para a onda não aparecer. */
const NO_RIPPLE = 9;

export interface LightPlaneOptions {
  /** Trecho GLSL com a função getLight, que desenha a luz. */
  shape: string;
  color: Rgb;
  size: readonly [width: number, height: number];
  opacity: IUniform<number>;
  renderOrder?: number;
}

export type LightPlane = Mesh<PlaneGeometry, ShaderMaterial>;

/** Plano que só emite luz: brilhos, ondas, rastros e energia. */
export function createLightPlane(
  { uniforms }: StationContext,
  { shape, color, size, opacity, renderOrder = 5 }: LightPlaneOptions,
): LightPlane {
  const plane = new Mesh(
    new PlaneGeometry(...size),
    new ShaderMaterial({
      ...additiveMaterialOptions,
      uniforms: {
        uTime: uniforms.uTime,
        uNoise: uniforms.uNoise,
        uOpacity: opacity,
        uColor: { value: new Color(...color) },
        uPulse: { value: 0 },
        uRipple: { value: NO_RIPPLE },
      },
      vertexShader: planeVertex,
      fragmentShader: lightPlaneChunk + shape + lightPlaneFragment,
    }),
  );
  plane.renderOrder = renderOrder;
  return plane;
}
