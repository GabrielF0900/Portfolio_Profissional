import { Color, DoubleSide, Group, Mesh, ShaderMaterial, type BufferGeometry } from "three";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { lightingChunks } from "../shaders/lighting-chunks";
import { mergeColoredGeometries } from "@/shared/three/merge-colored-geometries";
import { createSolidMaterial } from "../solid/solid-material";
import { getWaveHeight } from "../environment/wave-height";
import { FishingRod } from "./FishingRod";
import { createHullParts } from "./hull-geometry";
import { createPennantGeometry, createSailsGeometry } from "./sail-geometries";
import boatReflectionFragment from "./shaders/boat-reflection.frag.glsl";
import boatReflectionVertex from "./shaders/boat-reflection.vert.glsl";
import pennantFragment from "./shaders/pennant.frag.glsl";
import pennantVertex from "./shaders/pennant.vert.glsl";
import sailsFragment from "./shaders/sails.frag.glsl";
import sailsVertex from "./shaders/sails.vert.glsl";

const HALF_LENGTH = 1.5;
const HALF_WIDTH = 0.6;

/** Saveiro à vela que balança com as ondas, com alguém pescando na popa. */
export class Sailboat {
  readonly object = new Group();
  readonly rod: FishingRod;
  /** Parte que sobe, desce e se inclina com o mar. */
  private readonly vessel = new Group();
  private readonly reflection = new Group();

  constructor(private readonly uniforms: SalvadorUniforms) {
    const hull = mergeColoredGeometries(createHullParts());
    const sails = createSailsGeometry();
    this.rod = new FishingRod(uniforms);
    this.vessel.rotation.order = "YXZ";
    this.vessel.add(
      this.rod.object,
      new Mesh(hull, createSolidMaterial(uniforms)),
      this.createSails(sails),
      this.createPennant(),
    );
    this.reflection.add(
      this.createReflection(hull, [0.1, 0.055, 0.07]),
      this.createReflection(sails, [0.6, 0.3, 0.2]),
    );
    this.object.add(this.vessel, this.reflection);
    disableFrustumCulling(this.object);
  }

  /** Lê a altura do mar na proa, na popa e nos dois lados. */
  rideWaves(deltaSeconds: number): void {
    const { position, rotation } = this.object;
    const forwardX = Math.cos(rotation.y);
    const forwardZ = -Math.sin(rotation.y);
    const { uTime, uSeaHeight } = this.uniforms;
    const readSea = (offsetX: number, offsetZ: number) =>
      getWaveHeight(position.x + offsetX, position.z + offsetZ, uTime.value, uSeaHeight.value);

    const bow = readSea(forwardX * HALF_LENGTH, forwardZ * HALF_LENGTH);
    const stern = readSea(-forwardX * HALF_LENGTH, -forwardZ * HALF_LENGTH);
    const starboard = readSea(-forwardZ * HALF_WIDTH, forwardX * HALF_WIDTH);
    const port = readSea(forwardZ * HALF_WIDTH, -forwardX * HALF_WIDTH);

    const ease = 1 - Math.exp(-deltaSeconds * 3);
    const { vessel } = this;
    vessel.position.y += ((bow + stern + starboard + port) / 4 + 0.04 - vessel.position.y) * ease;
    vessel.rotation.z += ((bow - stern) * 0.3 - vessel.rotation.z) * ease;
    vessel.rotation.x += (-0.06 + (port - starboard) * 0.45 - vessel.rotation.x) * ease;
    this.reflection.rotation.copy(vessel.rotation);
  }

  private createSails(geometry: BufferGeometry): Mesh {
    return new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: this.uniforms,
        side: DoubleSide,
        vertexShader: sailsVertex,
        fragmentShader: lightingChunks + sailsFragment,
      }),
    );
  }

  private createPennant(): Mesh {
    return new Mesh(
      createPennantGeometry(),
      new ShaderMaterial({
        uniforms: this.uniforms,
        side: DoubleSide,
        vertexShader: pennantVertex,
        fragmentShader: pennantFragment,
      }),
    );
  }

  /** A mesma silhueta, invertida e quebrada pelas ondas. */
  private createReflection(geometry: BufferGeometry, color: [number, number, number]): Mesh {
    const reflection = new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms: { ...this.uniforms, uColor: { value: new Color(...color) } },
        side: DoubleSide,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        vertexShader: boatReflectionVertex,
        fragmentShader: boatReflectionFragment,
      }),
    );
    reflection.renderOrder = -1;
    return reflection;
  }
}
