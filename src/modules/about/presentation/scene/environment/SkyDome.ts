import {
  BackSide,
  CustomBlending,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  SphereGeometry,
} from "three";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { lightingChunks } from "../shaders/lighting-chunks";
import skyDomeFragment from "./shaders/sky-dome.frag.glsl";
import skyDomeVertex from "./shaders/sky-dome.vert.glsl";

/** Brilho da cidade e nuvens do amanhecer. À noite, deixa ver as estrelas de trás. */
export function createSkyDome(uniforms: SalvadorUniforms): Mesh {
  const dome = new Mesh(
    new SphereGeometry(240, 48, 32),
    new ShaderMaterial({
      uniforms,
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      vertexShader: skyDomeVertex,
      fragmentShader: lightingChunks + skyDomeFragment,
    }),
  );
  dome.renderOrder = -2;
  dome.frustumCulled = false;
  return dome;
}
