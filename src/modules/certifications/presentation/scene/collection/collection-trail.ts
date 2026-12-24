import { Line, ShaderMaterial, Vector3, type IUniform } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createGeometry } from "@/shared/three/create-geometry";
import type { StationContext } from "@/shared/three/station/station-context";
import { placeOnCollectionOrbit } from "./collection-orbit";
import collectionTrailFragment from "./shaders/collection-trail.frag.glsl";
import collectionTrailVertex from "./shaders/collection-trail.vert.glsl";

const SEGMENTS = 160;

/** Linha de luz por onde os certificados passam. */
export function createCollectionTrail(
  { uniforms }: StationContext,
  opacity: IUniform<number>,
): Line {
  const positions: number[] = [];
  const progress: number[] = [];
  const point = new Vector3();
  for (let index = 0; index <= SEGMENTS; index++) {
    placeOnCollectionOrbit(point, (index / SEGMENTS) * 2 * Math.PI);
    positions.push(point.x, point.y, point.z);
    progress.push(index / SEGMENTS);
  }
  const trail = new Line(
    createGeometry({ position: [positions, 3], aProgress: [progress, 1] }),
    new ShaderMaterial({
      ...additiveMaterialOptions,
      uniforms: { uTime: uniforms.uTime, uOpacity: opacity },
      vertexShader: collectionTrailVertex,
      fragmentShader: collectionTrailFragment,
    }),
  );
  trail.renderOrder = 4;
  return trail;
}
