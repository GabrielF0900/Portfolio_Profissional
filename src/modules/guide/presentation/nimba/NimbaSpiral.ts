import {
  AdditiveBlending,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  BufferGeometry,
  LineSegments,
  Mesh,
  Points,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from "three";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import ribbonsFragment from "./shaders/light-ribbons.frag.glsl";
import ribbonsVertex from "./shaders/light-ribbons.vert.glsl";
import silkFragment from "./shaders/silk.frag.glsl";
import silkVertex from "./shaders/silk.vert.glsl";
import sparksFragment from "./shaders/sparks.frag.glsl";
import sparksVertex from "./shaders/sparks.vert.glsl";
import spiralShapeChunk from "./shaders/spiral-shape.chunk.glsl";

const SILK_THREAD_STEP = 3;
const SILK_POINT_STEP = 2;

function createThreadGeometries(threads: number, pointsPerThread: number) {
  const positions: number[] = [];
  const lineIndices: number[] = [];
  const silkIndices: number[] = [];

  for (let thread = 0; thread < threads; thread++) {
    for (let point = 0; point < pointsPerThread; point++) {
      const vertex = thread * pointsPerThread + point;
      positions.push(point / (pointsPerThread - 1), thread / (threads - 1), 0);
      if (point < pointsPerThread - 1) lineIndices.push(vertex, vertex + 1);

      const startsSilkPatch =
        thread % SILK_THREAD_STEP === 0 &&
        thread + SILK_THREAD_STEP < threads &&
        point % SILK_POINT_STEP === 0 &&
        point + SILK_POINT_STEP < pointsPerThread;
      if (startsSilkPatch) {
        const across = vertex + SILK_THREAD_STEP * pointsPerThread;
        silkIndices.push(vertex, vertex + 2, across, vertex + 2, across + 2, across);
      }
    }
  }

  const position = new Float32BufferAttribute(positions, 3);
  const lines = new BufferGeometry();
  lines.setAttribute("position", position);
  lines.setIndex(lineIndices);
  const silk = new BufferGeometry();
  silk.setAttribute("position", position);
  silk.setIndex(silkIndices);
  return { lines, silk };
}

function createSparksGeometry(count: number): BufferGeometry {
  const geometry = new BufferGeometry();
  const randoms = Array.from({ length: count * 3 }, () => Math.random());
  geometry.setAttribute("position", new Float32BufferAttribute(randoms, 3));
  return geometry;
}

/** Corpo da Nimba: fitas de luz em espiral, que também formam a nuvem e o halo. */
export class NimbaSpiral {
  readonly object = new Group();
  readonly uniforms;
  private readonly silk: Mesh;

  constructor(time: IUniform<number>, isCompact: boolean) {
    this.uniforms = {
      uTime: time,
      uGrowth: { value: 0 },
      uVoice: { value: 0 },
      uCenter: { value: new Vector3(0, 0, -5) },
      uRadius: { value: 0.6 },
      uOpacity: { value: 1 },
      uCloudMorph: { value: 0 },
      uHaloMorph: { value: 0 },
      uPixelScale: { value: 1 },
    };
    const createMaterial = (vertexShader: string, fragmentShader: string) =>
      new ShaderMaterial({
        uniforms: this.uniforms,
        defines: { BRIGHTNESS: isCompact ? "1.75" : "1.25" },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        vertexShader: spiralShapeChunk + vertexShader,
        fragmentShader,
      });

    const geometries = isCompact
      ? createThreadGeometries(36, 200)
      : createThreadGeometries(70, 320);
    this.silk = new Mesh(geometries.silk, createMaterial(silkVertex, silkFragment));
    this.object.add(
      this.silk,
      new LineSegments(geometries.lines, createMaterial(ribbonsVertex, ribbonsFragment)),
      new Points(
        createSparksGeometry(isCompact ? 420 : 1100),
        createMaterial(sparksVertex, sparksFragment),
      ),
    );
    this.object.children.forEach((child) => (child.renderOrder = 6));
    disableFrustumCulling(this.object);
  }

  hideSilk(): void {
    this.silk.visible = false;
  }
}
