import {
  Camera,
  ClampToEdgeWrapping,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
  type Texture,
  type WebGLRenderer,
} from "three";
import fractalNoiseChunk from "../sky/shaders/fractal-noise.chunk.glsl";
import planetBakeFragment from "./shaders/planet-bake.frag.glsl";
import planetBakeVertex from "./shaders/planet-bake.vert.glsl";
import type { PlanetId } from "./planets-data";

/**
 * Pinta o mapa de um planeta na placa de vídeo, uma única vez. Nada é baixado.
 * O alfa guarda o relevo.
 */
export function bakePlanetMap(renderer: WebGLRenderer, planet: PlanetId, width: number): Texture {
  const plane = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      defines: { [`IS_${planet.toUpperCase()}`]: "" },
      vertexShader: planetBakeVertex,
      fragmentShader: fractalNoiseChunk + planetBakeFragment,
    }),
  );
  const scene = new Scene();
  scene.add(plane);
  const target = new WebGLRenderTarget(width, width / 2, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    wrapS: RepeatWrapping,
    wrapT: ClampToEdgeWrapping,
    anisotropy: 4,
    depthBuffer: false,
  });
  renderer.setRenderTarget(target);
  renderer.render(scene, new Camera());
  renderer.setRenderTarget(null);
  plane.geometry.dispose();
  plane.material.dispose();
  return target.texture;
}
