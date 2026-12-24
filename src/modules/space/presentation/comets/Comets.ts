import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  Vector3,
} from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import { appendRibbonIndices } from "@/shared/three/ribbon-indices";
import type { SpaceUniforms } from "../space-uniforms";
import { cometOrbitsData, type CometOrbit } from "./comets-data";
import dustFragment from "./shaders/comet-dust.frag.glsl";
import dustVertex from "./shaders/comet-dust.vert.glsl";
import cometOrbitChunk from "./shaders/comet-orbit.chunk.glsl";
import tailFragment from "./shaders/comet-tail.frag.glsl";
import tailVertex from "./shaders/comet-tail.vert.glsl";

const TAIL_STEPS = 72;
const COMPACT_COMET_COUNT = 4;
const TAIL_KINDS = { dust: 0, ion: 1 } as const;
const SHADER_DEFINES = { TAIL_LENGTH: "1.25" };

/** Acumula os dados de órbita que se repetem em cada vértice de um cometa. */
class OrbitAttributes {
  private readonly orbits: number[] = [];
  private readonly motions: number[] = [];
  private readonly looks: number[] = [];

  push(comet: CometOrbit): void {
    this.orbits.push(comet.semiMajorAxis, comet.semiMinorAxis, comet.centerOffset, comet.tiltX);
    this.motions.push(comet.speed, comet.phase, 0, comet.tiltZ);
    this.looks.push(comet.brightness, comet.tailWidth);
  }

  applyTo(geometry: BufferGeometry): void {
    geometry.setAttribute("aOrbit", new Float32BufferAttribute(this.orbits, 4));
    geometry.setAttribute("aMotion", new Float32BufferAttribute(this.motions, 4));
    geometry.setAttribute("aLook", new Float32BufferAttribute(this.looks, 2));
  }
}

function createTailsGeometry(comets: readonly CometOrbit[]): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const attributes = new OrbitAttributes();

  for (const comet of comets) {
    for (const kind of Object.values(TAIL_KINDS)) {
      appendRibbonIndices(indices, positions.length / 3, TAIL_STEPS);
      for (let step = 0; step <= TAIL_STEPS; step++) {
        for (const side of [-1, 1]) {
          positions.push(Math.pow(step / TAIL_STEPS, 1.35), side, kind);
          attributes.push(comet);
        }
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  attributes.applyTo(geometry);
  return geometry;
}

/** O primeiro ponto de cada cometa é o núcleo; os outros são poeira que se solta. */
function createDustGeometry(comets: readonly CometOrbit[], grainsPerComet: number) {
  const positions: number[] = [];
  const scatters: number[] = [];
  const attributes = new OrbitAttributes();
  const randomSigned = () => Math.random() * 2 - 1;

  for (const comet of comets) {
    for (let grain = 0; grain <= grainsPerComet; grain++) {
      const isNucleus = grain === 0;
      positions.push(
        isNucleus ? 0 : Math.pow(Math.random(), 1.5),
        isNucleus ? 0 : 1,
        Math.random(),
      );
      scatters.push(randomSigned(), randomSigned(), randomSigned());
      attributes.push(comet);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aScatter", new Float32BufferAttribute(scatters, 3));
  attributes.applyTo(geometry);
  return geometry;
}

/** Cometas em órbita, com núcleo, cauda dupla e poeira. */
export class Comets {
  readonly object = new Group();
  private readonly uniforms;

  constructor(space: SpaceUniforms, isCompact: boolean) {
    this.uniforms = {
      uTime: space.uTime,
      uOpacity: { value: 0 },
      uViewerPosition: { value: new Vector3() },
      uAspect: { value: 1.6 },
      uPixelScale: { value: 1 },
    };
    const comets = isCompact ? cometOrbitsData.slice(0, COMPACT_COMET_COUNT) : cometOrbitsData;
    const sharedOptions = {
      ...additiveMaterialOptions,
      uniforms: this.uniforms,
      defines: SHADER_DEFINES,
    };

    this.object.add(
      new Mesh(
        createTailsGeometry(comets),
        new ShaderMaterial({
          ...sharedOptions,
          vertexShader: cometOrbitChunk + tailVertex,
          fragmentShader: tailFragment,
        }),
      ),
      new Points(
        createDustGeometry(comets, isCompact ? 70 : 150),
        new ShaderMaterial({
          ...sharedOptions,
          vertexShader: cometOrbitChunk + dustVertex,
          fragmentShader: dustFragment,
        }),
      ),
    );
    this.object.children.forEach((child) => (child.renderOrder = 4));
    disableFrustumCulling(this.object);
  }

  update({ camera, viewport, pixelScale }: FrameContext, opacity: number): void {
    this.object.visible = opacity > 0.01;
    this.uniforms.uOpacity.value = opacity;
    this.uniforms.uViewerPosition.value.copy(camera.position);
    this.uniforms.uAspect.value = viewport.aspect;
    this.uniforms.uPixelScale.value = pixelScale;
  }
}
