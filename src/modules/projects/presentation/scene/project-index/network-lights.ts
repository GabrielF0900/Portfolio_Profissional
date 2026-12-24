import {
  Float32BufferAttribute,
  FrontSide,
  IcosahedronGeometry,
  Mesh,
  QuadraticBezierCurve3,
  ShaderMaterial,
  TubeGeometry,
  type IUniform,
  type Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import type { StationContext } from "@/shared/three/station/station-context";
import { createNetworkLinks } from "./network-layout";
import networkCoreFragment from "./shaders/network-core.frag.glsl";
import networkCoreVertex from "./shaders/network-core.vert.glsl";
import networkLinksFragment from "./shaders/network-links.frag.glsl";
import networkLinksVertex from "./shaders/network-links.vert.glsl";

/** As ligações passam um pouco para fora dos pontos. */
const LINK_RADIUS = 0.66;

/** Linhas de luz entre os projetos, com pulsos que andam por elas. */
export function createNetworkLinkLights(
  { uniforms }: StationContext,
  opacity: IUniform<number>,
  positions: readonly Vector3[],
): Mesh {
  const links = createNetworkLinks(positions);
  const tubes = links.map(([from, to], index) => {
    const middle = positions[from].clone().add(positions[to]).setLength(LINK_RADIUS);
    const curve = new QuadraticBezierCurve3(positions[from], middle, positions[to]);
    const tube = new TubeGeometry(curve, 12, 0.0035, 5);
    const order = new Array<number>(tube.attributes.position.count).fill(index / links.length);
    return tube.setAttribute("aOrder", new Float32BufferAttribute(order, 1));
  });
  const lights = new Mesh(
    mergeGeometries(tubes),
    new ShaderMaterial({
      ...additiveMaterialOptions,
      uniforms: { uTime: uniforms.uTime, uOpacity: opacity },
      vertexShader: networkLinksVertex,
      fragmentShader: networkLinksFragment,
    }),
  );
  lights.renderOrder = 5;
  return lights;
}

/** Núcleo de energia, que dá lugar à miniatura. */
export function createNetworkCore(
  { uniforms }: StationContext,
  opacity: IUniform<number>,
): Mesh {
  const core = new Mesh(
    new IcosahedronGeometry(0.24, 2),
    new ShaderMaterial({
      ...additiveMaterialOptions,
      side: FrontSide,
      uniforms: { uTime: uniforms.uTime, uNoise: uniforms.uNoise, uOpacity: opacity },
      vertexShader: networkCoreVertex,
      fragmentShader: networkCoreFragment,
    }),
  );
  core.renderOrder = 4;
  return core;
}
