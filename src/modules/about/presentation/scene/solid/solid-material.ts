import { DoubleSide, ShaderMaterial, type IUniform } from "three";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { lightingChunks } from "../shaders/lighting-chunks";
import solidFragment from "./shaders/solid.frag.glsl";
import solidVertex from "./shaders/solid.vert.glsl";

interface SolidMaterialChanges {
  vertexShader?: string;
  uniforms?: Record<string, IUniform>;
}

/** Superfície fosca, iluminada pela lua, pela lente do farol e pelo amanhecer. */
export function createSolidMaterial(
  uniforms: SalvadorUniforms,
  { vertexShader = solidVertex, uniforms: extraUniforms }: SolidMaterialChanges = {},
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...uniforms, ...extraUniforms },
    side: DoubleSide,
    vertexShader,
    fragmentShader: lightingChunks + solidFragment,
  });
}
