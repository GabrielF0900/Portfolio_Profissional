import {
  DoubleSide,
  Group,
  Mesh,
  ShaderMaterial,
  Vector2,
  Vector3,
  type BufferGeometry,
} from "three";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { lightingChunks } from "../shaders/lighting-chunks";
import animalReflectionFragment from "./shaders/animal-reflection.frag.glsl";
import animalReflectionVertex from "./shaders/animal-reflection.vert.glsl";
import animalFragment from "./shaders/animal.frag.glsl";
import animalVertex from "./shaders/animal.vert.glsl";
import leapPathChunk from "./shaders/leap-path.chunk.glsl";

export interface LeapMotion {
  forwardSpeed: number;
  upwardSpeed: number;
  gravity: number;
  /** Giro do corpo no ar, em radianos. */
  roll?: number;
  /** De 0, corpo flexível que segue a curva, a 1, corpo rígido. */
  stiffness?: number;
}

export function getAirborneSeconds({ upwardSpeed, gravity }: LeapMotion): number {
  return (2 * upwardSpeed) / gravity;
}

/** O corpo segue a curva do salto, por isso dobra como o de um animal de verdade. */
export class LeapingAnimal {
  readonly object = new Group();
  private readonly uniforms;

  constructor(geometry: BufferGeometry, salvador: SalvadorUniforms, length: number) {
    this.uniforms = {
      ...salvador,
      uLaunchPoint: { value: new Vector3() },
      /** Velocidade para a frente, para cima e gravidade. */
      uLaunchSpeed: { value: new Vector3(3, 4, 9.8) },
      uHeading: { value: new Vector2(1, 0) },
      uElapsed: { value: 9 },
      uLength: { value: length },
      uRoll: { value: 0 },
      uStiffness: { value: 0 },
    };
    this.object.add(this.createReflection(geometry), this.createBody(geometry));
    disableFrustumCulling(this.object);
  }

  launch(origin: Vector3, heading: Vector2, motion: LeapMotion): void {
    this.uniforms.uLaunchPoint.value.copy(origin);
    this.uniforms.uHeading.value.copy(heading);
    this.uniforms.uLaunchSpeed.value.set(
      motion.forwardSpeed,
      motion.upwardSpeed,
      motion.gravity,
    );
    this.uniforms.uRoll.value = motion.roll ?? 0;
    this.uniforms.uStiffness.value = motion.stiffness ?? 0;
  }

  /** Segundos desde a saída da água. Valores negativos mostram a subida. */
  set elapsed(seconds: number) {
    this.uniforms.uElapsed.value = seconds;
  }

  private createBody(geometry: BufferGeometry): Mesh {
    return new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: this.uniforms,
        side: DoubleSide,
        vertexShader: leapPathChunk + animalVertex,
        fragmentShader: lightingChunks + animalFragment,
      }),
    );
  }

  private createReflection(geometry: BufferGeometry): Mesh {
    const reflection = new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: this.uniforms,
        side: DoubleSide,
        transparent: true,
        depthWrite: false,
        vertexShader: leapPathChunk + animalReflectionVertex,
        fragmentShader: animalReflectionFragment,
      }),
    );
    reflection.renderOrder = -1;
    return reflection;
  }
}
