import {
  CustomBlending,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  ShaderMaterial,
  type IUniform,
} from "three";
import discVertex from "./shaders/celestial-disc.vert.glsl";

/** Disco desenhado direto na tela, com espaço em volta para o brilho. */
export function createCelestialDisc<Uniforms extends Record<string, IUniform>>(
  uniforms: Uniforms,
  fragmentShader: string,
  glowExtent: number,
): Mesh<PlaneGeometry, ShaderMaterial> {
  const disc = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      defines: { GLOW_EXTENT: glowExtent.toFixed(2) },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      vertexShader: discVertex,
      fragmentShader,
    }),
  );
  disc.frustumCulled = false;
  return disc;
}
