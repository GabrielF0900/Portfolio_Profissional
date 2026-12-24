import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { StationContext } from "@/shared/three/station/station-context";
import { duskChunks } from "../shaders/dusk-chunks";
import skyFragment from "../shaders/sky.frag.glsl";
import skyVertex from "../shaders/sky.vert.glsl";

const SKY_RADIUS = 1100;

/** Céu do anoitecer, que acompanha a câmera. */
export function createDuskSky({ uniforms }: StationContext): Mesh {
  const sky = new Mesh(
    new SphereGeometry(SKY_RADIUS, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: skyVertex,
      fragmentShader: duskChunks + skyFragment,
    }),
  );
  sky.renderOrder = -5;
  return sky;
}
