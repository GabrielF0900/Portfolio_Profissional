import {
  AdditiveBlending,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import type { FrameContext } from "@/shared/three/frame-context";
import { LIGHTHOUSE_POSITION } from "../salvador-layout";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { mergeColoredGeometries } from "@/shared/three/merge-colored-geometries";
import { createSolidMaterial } from "../solid/solid-material";
import { createFortParts } from "./fort-geometry";
import { createPalmParts } from "./palm-geometry";
import beamFragment from "./shaders/beam.frag.glsl";
import beamVertex from "./shaders/beam.vert.glsl";
import haloFragment from "./shaders/halo.frag.glsl";
import haloVertex from "./shaders/halo.vert.glsl";
import lampFragment from "./shaders/lamp.frag.glsl";
import lampVertex from "./shaders/lamp.vert.glsl";
import { createTowerParts, TOWER_X } from "./tower-geometry";

const SCALE = 1.12;
const LAMP_POSITION = new Vector3(TOWER_X, 8.29, 0);
const BEAM_LENGTH = 74;
const ROTATION_SPEED = 0.36;
/** Ângulo fixo dos fachos quando a pessoa prefere menos movimento. */
const RESTING_ROTATION = -0.9;

/** Farol da Barra: forte, torre, coqueiros e os dois fachos de luz que giram. */
export class Lighthouse {
  readonly object = new Group();
  private readonly beams = new Group();
  private readonly halo: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly haloUniforms = { uIntensity: { value: 0 }, uSize: { value: 5 } };
  private readonly towardsCamera = new Vector3();

  constructor(
    private readonly uniforms: SalvadorUniforms,
    isCompact: boolean,
  ) {
    const building = new Mesh(
      mergeColoredGeometries([
        ...createFortParts(isCompact),
        ...createTowerParts(),
        ...createPalmParts(),
      ]),
      createSolidMaterial(uniforms),
    );
    this.beams.position.copy(LAMP_POSITION);
    this.beams.add(this.createBeam(0), this.createBeam(Math.PI));
    this.halo = this.createHalo();
    this.object.add(building, this.createLamp(), this.beams, this.halo);
    this.object.position.copy(LIGHTHOUSE_POSITION);
    this.object.scale.setScalar(SCALE);
  }

  update({ camera, prefersReducedMotion }: FrameContext): void {
    const { uTime, uLampPosition, uBeamDirection, uCityLights } = this.uniforms;
    const rotation = prefersReducedMotion ? RESTING_ROTATION : -uTime.value * ROTATION_SPEED;
    this.beams.rotation.y = rotation;
    this.halo.getWorldPosition(uLampPosition.value);

    /* dos dois fachos, a água reflete o que está virado para a câmera */
    const beamDirection = uBeamDirection.value.set(Math.cos(rotation), 0, -Math.sin(rotation));
    const alignment = this.towardsCamera
      .copy(camera.position)
      .sub(uLampPosition.value)
      .setY(0)
      .normalize()
      .dot(beamDirection);
    if (alignment < 0) beamDirection.negate();

    const flash = Math.pow(Math.abs(alignment), 90);
    this.haloUniforms.uIntensity.value = uCityLights.value * (0.62 + flash * 0.9);
    this.haloUniforms.uSize.value = 5.5 + flash * 9;
  }

  private createLamp(): Mesh {
    const lamp = new Mesh(
      new CylinderGeometry(0.27, 0.27, 0.72, 20),
      new ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: lampVertex,
        fragmentShader: lampFragment,
      }),
    );
    lamp.position.copy(LAMP_POSITION);
    return lamp;
  }

  private createBeam(heading: number): Mesh {
    const cone = new CylinderGeometry(4.6, 0.16, BEAM_LENGTH, 40, 1, true)
      .translate(0, BEAM_LENGTH / 2, 0)
      .rotateZ(-Math.PI / 2)
      .rotateY(heading);
    return new Mesh(
      cone,
      new ShaderMaterial({
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        vertexShader: `#define BEAM_LENGTH ${BEAM_LENGTH}.0\n${beamVertex}`,
        fragmentShader: beamFragment,
      }),
    );
  }

  private createHalo(): Mesh<PlaneGeometry, ShaderMaterial> {
    const halo = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        uniforms: this.haloUniforms,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: haloVertex,
        fragmentShader: haloFragment,
      }),
    );
    halo.position.copy(LAMP_POSITION);
    halo.renderOrder = 4;
    halo.frustumCulled = false;
    return halo;
  }
}
