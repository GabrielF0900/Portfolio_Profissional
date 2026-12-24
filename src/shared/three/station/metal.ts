import { DoubleSide, Mesh, ShaderMaterial, type BufferGeometry, type IUniform } from "three";
import { mergeColoredGeometries, type ColoredPart } from "../merge-colored-geometries";
import depthOnlyFragment from "./shaders/depth-only.frag.glsl";
import depthOnlyVertex from "./shaders/depth-only.vert.glsl";
import metalFragment from "./shaders/metal.frag.glsl";
import metalVertex from "./shaders/metal.vert.glsl";
import noSurfaceBump from "./shaders/no-surface-bump.chunk.glsl";
import noSurfaceGlow from "./shaders/no-surface-glow.chunk.glsl";
import type { StationContext } from "./station-context";

const DEPTH_ORDER = 3.4;
const SOLID_ORDER = 3.5;

/** Grava só a profundidade, para a peça não mostrar o próprio interior enquanto aparece. */
const depthOnlyMaterial = new ShaderMaterial({
  colorWrite: false,
  transparent: true,
  side: DoubleSide,
  vertexShader: depthOnlyVertex,
  fragmentShader: depthOnlyFragment,
});

/** Trechos GLSL que mudam a aparência do metal. */
export interface MetalSurface {
  /** Função getSurfaceGlow, para luzes desenhadas na peça. */
  glow?: string;
  /** Função getSurfaceBump, para uma superfície amassada. */
  bump?: string;
}

export function createMetalMaterial(
  { uniforms }: StationContext,
  opacity: IUniform<number>,
  { glow = noSurfaceGlow, bump = noSurfaceBump }: MetalSurface = {},
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { ...uniforms, uOpacity: opacity },
    transparent: true,
    side: DoubleSide,
    vertexShader: metalVertex,
    fragmentShader: `uniform sampler2D uNoise;\n${bump}${glow}${metalFragment}`,
  });
}

export type SolidMesh = Mesh<BufferGeometry, ShaderMaterial>;

/** Objeto opaco que aparece aos poucos sem deixar ver as próprias costas. */
export function createSolidMesh(geometry: BufferGeometry, material: ShaderMaterial): SolidMesh {
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = SOLID_ORDER;
  const depthMesh = new Mesh(geometry, depthOnlyMaterial);
  depthMesh.renderOrder = DEPTH_ORDER;
  mesh.add(depthMesh);
  return mesh;
}

/** Junta as peças em um só objeto de metal. */
export function createMetalMesh(
  parts: readonly ColoredPart[],
  material: ShaderMaterial,
): SolidMesh {
  return createSolidMesh(mergeColoredGeometries(parts), material);
}
