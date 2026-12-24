import { Group, Mesh, ShaderMaterial, type IUniform } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { createLightPlane } from "@/shared/three/station/light-plane";
import { createTubeThrough } from "@/shared/three/station/part-geometry";
import lightTubeVertex from "@/shared/three/station/shaders/light-tube.vert.glsl";
import type { Point3 } from "@/shared/three/station/solid-shapes";
import type { StationContext } from "@/shared/three/station/station-context";
import { getCornerPosition, GROUND_Y, type ContactCorner } from "../contact-layout";
import contactThreadFragment from "./shaders/contact-thread.frag.glsl";
import groundLightShape from "./shaders/ground-light.chunk.glsl";

const THREAD_RADIUS = 0.013;

/** Todos sobem juntos do chão. Os de cima seguem pelo meio antes de se abrir. */
function getThreadPoints(corner: ContactCorner, isNarrow: boolean): Point3[] {
  const { x, y } = getCornerPosition(corner, isNarrow);
  const ground: Point3 = [0, GROUND_Y, -0.15];
  return corner.row === "bottom"
    ? [ground, [x * 0.05, GROUND_Y * 0.82, -0.18], [x * 0.42, y - 0.2, -0.24], [x * 0.92, y, -0.2]]
    : [
        ground,
        [x * 0.03, GROUND_Y * 0.7, -0.2],
        [x * 0.12, -0.36, -0.24],
        [x * 0.4, y - 0.36, -0.24],
        [x * 0.92, y, -0.2],
      ];
}

/** De Salvador, no chão, um fio de luz sobe até cada caminho. */
export function createContactThreads(
  { uniforms }: StationContext,
  opacity: IUniform<number>,
  corners: readonly ContactCorner[],
  isNarrow: boolean,
): Group {
  const threads = new Group();
  corners.forEach((corner, index) => {
    const thread = new Mesh(
      createTubeThrough(getThreadPoints(corner, isNarrow), THREAD_RADIUS, 64),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        uniforms: { uTime: uniforms.uTime, uOpacity: opacity, uIndex: { value: index } },
        vertexShader: lightTubeVertex,
        fragmentShader: contactThreadFragment,
      }),
    );
    thread.renderOrder = 2.8;
    threads.add(thread);
  });
  return threads;
}

/** Ondas de luz no chão, no ponto de onde os fios saem. */
export function createGroundLight(context: StationContext, opacity: IUniform<number>) {
  const light = createLightPlane(context, {
    shape: groundLightShape,
    color: [1, 0.62, 0.28],
    size: [0.9, 0.9],
    opacity,
    renderOrder: 2.7,
  });
  light.rotation.x = -Math.PI / 2;
  light.position.set(0, GROUND_Y + 0.02, -0.15);
  return light;
}
