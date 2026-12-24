import {
  Group,
  MathUtils,
  Matrix4,
  Mesh,
  ShaderMaterial,
  Vector3,
  type BufferGeometry,
  type Camera,
} from "three";
import { lerp, smoothStep, clamp } from "@/shared/math/interpolation";
import type { FrameContext } from "@/shared/three/frame-context";
import type { SpaceUniforms } from "../space-uniforms";
import {
  createSolarWings,
  createStationStructure,
  TRUSS_LENGTH,
} from "./create-station-geometry";
import lightChunk from "./shaders/station-light.chunk.glsl";
import solarWingsFragment from "./shaders/solar-wings.frag.glsl";
import stationVertex from "./shaders/station.vert.glsl";
import structureFragment from "./shaders/structure.frag.glsl";
import { StationCamera, type StationPose } from "./StationCamera";

/** Inclinação real da órbita. A altitude é ampliada, para a estação não encostar nas nuvens. */
const INCLINATION = MathUtils.degToRad(51.6);
const ORBIT_RADIUS = 1.1;
/** Uma volta real leva 92 minutos. */
const ORBIT_SECONDS = 170;
const ASCENDING_NODE = MathUtils.degToRad(-82);
const STARTING_ANGLE = -0.75;
/** Tamanho em raios da Terra: ampliada de longe, para aparecer, e menor de perto. */
const LENGTH_FROM_AFAR = 0.2;
const LENGTH_NEARBY = 0.05;

/** Estação Espacial Internacional, em voo ao redor do planeta. */
export class InternationalSpaceStation {
  readonly object = new Group();
  readonly cameraView = new StationCamera();
  private readonly opacity = { value: 0 };
  /** Clareia a estação vista de longe, para ela se destacar do planeta. */
  private readonly fill = { value: 1 };
  private readonly side = new Vector3();
  private readonly orientation = new Matrix4();
  private readonly pose: StationPose = {
    position: new Vector3(0, 0, ORBIT_RADIUS),
    up: new Vector3(0, 0, 1),
    forward: new Vector3(1, 0, 0),
    length: LENGTH_FROM_AFAR,
  };

  constructor(private readonly space: SpaceUniforms) {
    this.object.add(
      this.createPart(createStationStructure(), structureFragment, { HAS_COLOR: "" }),
      this.createPart(createSolarWings(), solarWingsFragment),
    );
    this.object.visible = false;
  }

  /** Ponto da tela logo abaixo da estação, ou null se ela estiver atrás do planeta. */
  projectToScreen(camera: Camera): { x: number; y: number } | null {
    if (this.opacity.value < 0.5 || this.cameraView.presence > 0.1) return null;
    const { position, length } = this.pose;
    const toStation = position.clone().sub(camera.position);
    const distance = toStation.length();
    const alongRay = -camera.position.dot(toStation.normalize());
    const missDistance = Math.sqrt(Math.max(0, camera.position.lengthSq() - alongRay ** 2));
    if (missDistance < 1.01 && distance > alongRay) return null;
    const below = position
      .clone()
      .addScaledVector(new Vector3().setFromMatrixColumn(camera.matrixWorld, 1), -length * 0.42)
      .project(camera);
    return { x: below.x, y: below.y };
  }

  update(
    frame: FrameContext,
    view: { opacity: number; isFollowing: boolean; pointer: Readonly<{ x: number; y: number }> },
  ): void {
    this.opacity.value = Math.max(view.opacity, this.cameraView.presence);
    this.object.visible = this.opacity.value > 0.01;
    this.moveAlongOrbit();
    this.cameraView.update(frame, this.pose, view.isFollowing, view.pointer);
    const closeness = this.cameraView.presence;
    this.fill.value = 1 - closeness;
    this.pose.length = lerp(LENGTH_FROM_AFAR, LENGTH_NEARBY, smoothStep(clamp(closeness * 1.4)));
    this.applyPose();
  }

  private moveAlongOrbit(): void {
    const angle = STARTING_ANGLE + (this.space.uTime.value / ORBIT_SECONDS) * 2 * Math.PI;
    const { position, up, forward } = this.pose;
    const pointAt = (target: Vector3, along: number) =>
      target
        .set(
          Math.sin(along) * Math.cos(INCLINATION),
          Math.sin(along) * Math.sin(INCLINATION),
          Math.cos(along),
        )
        .applyAxisAngle(this.object.up, ASCENDING_NODE);
    pointAt(up, angle);
    pointAt(forward, angle + Math.PI / 2);
    position.copy(up).multiplyScalar(ORBIT_RADIUS);
  }

  private applyPose(): void {
    const { position, up, forward, length } = this.pose;
    this.side.crossVectors(up, forward);
    this.object.quaternion.setFromRotationMatrix(
      this.orientation.makeBasis(this.side, up, forward),
    );
    this.object.position.copy(position);
    this.object.scale.setScalar(length / TRUSS_LENGTH);
  }

  private createPart(
    geometry: BufferGeometry,
    fragmentShader: string,
    defines: Record<string, string> = {},
  ): Mesh {
    const { uSunDirection, uCameraPosition } = this.space;
    const part = new Mesh(
      geometry,
      new ShaderMaterial({
        defines,
        uniforms: { uSunDirection, uCameraPosition, uOpacity: this.opacity, uFill: this.fill },
        transparent: true,
        vertexShader: stationVertex,
        fragmentShader: lightChunk + fragmentShader,
      }),
    );
    part.frustumCulled = false;
    part.renderOrder = 4;
    return part;
  }
}
