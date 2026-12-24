import { Color, Points, ShaderMaterial, type IUniform } from "three";
import { additiveMaterialOptions } from "../additive-material-options";
import { createGeometry } from "../create-geometry";
import type { Rgb } from "../merge-colored-geometries";
import lightDustFragment from "./shaders/light-dust.frag.glsl";
import lightDustVertex from "./shaders/light-dust.vert.glsl";
import type { StationContext } from "./station-context";

export interface LightDustOptions {
  /** Trecho GLSL com a função moveGrain, que calcula o caminho de cada grão. */
  motion: string;
  count: number;
  color: Rgb;
  size: number;
  opacity: IUniform<number>;
}

/** Poeira de luz. A placa de vídeo calcula a posição de cada grão. */
export function createLightDust(
  { uniforms, pixelScale }: StationContext,
  { motion, count, color, size, opacity }: LightDustOptions,
): Points {
  const seeds: number[] = [];
  for (let i = 0; i < count; i++) seeds.push(Math.random(), Math.random(), i / count);

  const dust = new Points(
    createGeometry({ position: [seeds, 3] }),
    new ShaderMaterial({
      ...additiveMaterialOptions,
      uniforms: {
        uTime: uniforms.uTime,
        uOpacity: opacity,
        uPixelScale: pixelScale,
        uSize: { value: size },
        uColor: { value: new Color(...color) },
      },
      vertexShader: `uniform float uTime;\n${motion}${lightDustVertex}`,
      fragmentShader: lightDustFragment,
    }),
  );
  dust.renderOrder = 6;
  return dust;
}
