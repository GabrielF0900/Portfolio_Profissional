import { DoubleSide, Mesh, ShaderMaterial, type BufferGeometry, type IUniform } from "three";
import { mergeColoredGeometries, type ColoredPart } from "../merge-colored-geometries";
import depthOnlyFragment from "./shaders/depth-only.frag.glsl";
import depthOnlyVertex from "./shaders/depth-only.vert.glsl";
import metalFragment from "./shaders/metal.frag.glsl";
import metalVertex from "./shaders/metal.vert.glsl";
import noSurfaceGlow from "./shaders/no-surface-glow.chunk.glsl";
import type { StationContext } from "./station-context";

const DEPTH_ORDER = 3.4;
const METAL_ORDER = 3.5;

/** Grava só a profundidade, para a peça não mostrar o próprio interior enquanto aparece. */
const depthOnlyMaterial = new ShaderMaterial({
  colorWrite: false,
  transparent: true,
  side: DoubleSide,
  vertexShader: depthOnlyVertex,
  fragmentShader: depthOnlyFragment,
});

/** `surfaceGlow` é um trecho GLSL com a função getSurfaceGlow, para luzes desenhadas na peça. */
export function createMetalMaterial(
  { uniforms }: StationContext,
  opacity: IUniform<number>,
  surfaceGlow = noSurfaceGlow,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...uniforms, uOpacity: opacity },
    transparent: true,
    side: DoubleSide,
    vertexShader: metalVertex,
    fragmentShader: surfaceGlow + metalFragment,
  });
}

/** Junta as peças em um só objeto de metal. */
export function createMetalMesh(
  parts: readonly ColoredPart[],
  material: ShaderMaterial,
): Mesh<BufferGeometry, ShaderMaterial> {
  const geometry = mergeColoredGeometries(parts);
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = METAL_ORDER;
  const depthMesh = new Mesh(geometry, depthOnlyMaterial);
  depthMesh.renderOrder = DEPTH_ORDER;
  mesh.add(depthMesh);
  return mesh;
}
