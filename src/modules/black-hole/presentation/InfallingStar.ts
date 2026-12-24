import { BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector4 } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { CAPTURE_SECONDS, type SharedUniforms } from "./shared-uniforms";
import infallChunk from "./shaders/infall.chunk.glsl";
import lightPathsChunk from "./shaders/light-paths.chunk.glsl";
import streamFragment from "./shaders/stream.frag.glsl";
import streamVertex from "./shaders/stream.vert.glsl";
import { lightPathDefines } from "./light-path-textures";

/** Distância, ângulo e altura iniciais, e quanto a espiral se fecha. */
const STAR_ORBIT = new Vector4(12.5, 0, 2.6, 1.9);
const STAR_SIZE = 0.42;
/** Parte do gás ainda cai depois do centro da estrela. */
const TAIL_SECONDS = 7;
const PAUSE_SECONDS = 5;

function createNormalRandom(): () => number {
  let seed = 20261224;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed + 0.5) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
}

function createStarGeometry(count: number): BufferGeometry {
  const normal = createNormalRandom();
  const scatter = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    scatter.set([normal(), normal(), normal(), Math.min(2.5, Math.abs(normal()))], i * 4);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("aScatter", new BufferAttribute(scatter, 4));
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  return geometry;
}

/** Estrela que se aproxima demais, vira um fio de gás e desaparece no horizonte. */
export class InfallingStar {
  readonly object: Points<BufferGeometry, ShaderMaterial>;
  /** Clarão no disco enquanto o gás cai, de 0 a 1. */
  flare = 0;
  private seconds = 0;
  private readonly uniforms;

  constructor(shared: SharedUniforms, isCompact: boolean) {
    this.uniforms = {
      ...shared,
      uOrbit: { value: STAR_ORBIT.clone() },
      uSeconds: { value: 0 },
      uStarSize: { value: STAR_SIZE },
      uPointScale: { value: 60 },
    };
    this.object = new Points(
      createStarGeometry(isCompact ? 5000 : 9000),
      new ShaderMaterial({
        ...additiveMaterialOptions,
        defines: lightPathDefines,
        uniforms: this.uniforms,
        vertexShader: lightPathsChunk + infallChunk + streamVertex,
        fragmentShader: streamFragment,
      }),
    );
    this.object.frustumCulled = false;
    this.object.renderOrder = 3;
  }

  /** Lança a estrela de um lado visível para quem observa. */
  launch(viewLongitude: number): void {
    this.seconds = 0;
    this.uniforms.uOrbit.value.y = viewLongitude - 1.15;
  }

  update(deltaSeconds: number, viewLongitude: number, pixelHeight: number): void {
    this.seconds += deltaSeconds;
    if (this.seconds > CAPTURE_SECONDS + TAIL_SECONDS + PAUSE_SECONDS) this.launch(viewLongitude);
    this.uniforms.uSeconds.value = this.seconds;
    this.uniforms.uPointScale.value = pixelHeight * 0.16;
    const sinceMerger = (this.seconds - CAPTURE_SECONDS * 0.8) / 3;
    this.flare = sinceMerger > 0 ? sinceMerger * Math.exp(1 - sinceMerger) : 0;
  }
}
