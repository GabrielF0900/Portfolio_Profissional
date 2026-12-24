import { MathUtils, Matrix3, Matrix4, PerspectiveCamera, Quaternion } from "three";
import { clamp, easeFactor, lerp, smootherStep } from "@/shared/math/interpolation";
import type { Viewport } from "@/shared/three/frame-context";
import { toGlobePosition, type GeographicPoint } from "@/shared/three/geographic-coordinates";
import type { SectionCameraView } from "@/shared/three/section-camera-view";
import type { JourneyCamera } from "../../application/ports";
import type { CameraPose, CameraPoseId } from "../../domain/camera-pose";
import { cameraPosesData } from "../../infrastructure/camera-poses-data";

const FIELD_OF_VIEW = 34;
const HALF_VIEW_TANGENT = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
const DRAG_DEGREES_PER_PIXEL = 0.16;
/** Graus por segundo do passeio lento da câmera quando ninguém mexe nela. */
const IDLE_DRIFT: Readonly<Record<CameraPoseId, number>> = {
  name: 0,
  welcome: 0.75,
  introduction: 0.45,
  exploring: 0.9,
  salvador: 0,
  descent: 0.45,
  ascent: 0.45,
  routes: 0.45,
  "sao-paulo": 0,
  "sao-paulo-descent": 0.45,
  "sao-paulo-ascent": 0.45,
};
/** Abaixo desta distância, em raios da Terra, a altura é percorrida em escala logarítmica. */
const NEAR_SURFACE_DISTANCE = 1.1;
const LOWEST_DISTANCE = 0.994;
const SECTION_NEAR_PLANE = 0.004;

/** Giro dado pela pessoa em cima do enquadramento. */
interface ManualRotation {
  longitude: number;
  latitude: number;
  zoom: number;
}

const poseKeys = Object.keys(cameraPosesData.name.wide) as (keyof CameraPose)[];

/** Perto do chão, cada metade da altura leva o mesmo tempo, e a chegada não parece uma queda. */
function interpolateAltitude(start: number, end: number, progress: number): number {
  const startAltitude = Math.log(start - LOWEST_DISTANCE);
  const endAltitude = Math.log(end - LOWEST_DISTANCE);
  return LOWEST_DISTANCE + Math.exp(lerp(startAltitude, endAltitude, progress));
}

function interpolatePose(start: CameraPose, end: CameraPose, progress: number): CameraPose {
  const pose = { ...end };
  for (const key of poseKeys) pose[key] = lerp(start[key], end[key], progress);
  if (Math.min(start.distance, end.distance) < NEAR_SURFACE_DISTANCE) {
    pose.distance = interpolateAltitude(start.distance, end.distance, progress);
  }
  return pose;
}

/** Menor volta equivalente, entre -180 e 180 graus. */
function normalizeAngle(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}

/** Câmera que voa entre enquadramentos do planeta e aceita giro e zoom livres. */
export class OrbitCamera implements JourneyCamera {
  readonly camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 200);
  readonly skyRotation = new Matrix3();
  private poseId: CameraPoseId = "name";
  private pose: CameraPose;
  private flightStart: CameraPose;
  private flightProgress = 1;
  private flightDuration = 1;
  private readonly manual: ManualRotation = { longitude: 0, latitude: 0, zoom: 0 };
  private manualAtFlightStart: ManualRotation = { ...this.manual };
  private spinSpeed = 0;
  private isDragging = false;
  private readonly pointer = { x: 0, y: 0 };
  private readonly smoothPointer = { x: 0, y: 0 };
  /** Deslocamento atual do centro da imagem, já com as seções em cena. */
  private viewOffset = { x: 0, y: 0 };
  private readonly skyMatrix = new Matrix4();
  private readonly stepMatrix = new Matrix4();
  private readonly skyOrientation = new Quaternion();
  private readonly sectionSkyOrientation = new Quaternion();
  /** Câmeras das seções em órbita que estão em cena, da primeira para a última. */
  private sectionViews: readonly SectionCameraView[] = [];

  constructor(
    private viewport: Viewport,
    private readonly prefersReducedMotion: boolean,
  ) {
    this.pose = this.getTargetPose();
    this.flightStart = this.pose;
    this.resize(viewport);
  }

  get flightCompletion(): number {
    return this.flightProgress;
  }

  get destination(): CameraPoseId {
    return this.poseId;
  }

  get isNearSurface(): boolean {
    return this.pose.distance < NEAR_SURFACE_DISTANCE;
  }

  /** Posição suavizada do ponteiro, de -1 a 1. */
  get pointerPosition(): Readonly<{ x: number; y: number }> {
    return this.smoothPointer;
  }

  /** Giro dado pela pessoa, com o passeio lento já somado. */
  get manualRotation(): Readonly<ManualRotation> {
    return this.manual;
  }

  get centerOffset(): { x: number; y: number } {
    return { x: this.pose.offsetX, y: this.pose.offsetY };
  }

  /** Direção do Sol. Girar o planeta à mão não muda a hora do dia. */
  get sunPosition(): GeographicPoint {
    const manualLongitude = this.poseId === "exploring" ? 0 : this.manual.longitude;
    const longitude = this.pose.longitude + manualLongitude + this.pose.sunLongitude;
    return this.sectionViews.reduce<GeographicPoint>(
      (sun, { presence, sunLatitude, sunLongitude }) => ({
        latitude: lerp(sun.latitude, sunLatitude, presence),
        longitude: sun.longitude + normalizeAngle(sunLongitude - sun.longitude) * presence,
      }),
      { latitude: this.pose.sunLatitude, longitude },
    );
  }

  flyTo(poseId: CameraPoseId, seconds: number): void {
    this.manual.longitude = normalizeAngle(this.manual.longitude);
    this.manualAtFlightStart = { ...this.manual };
    this.flightStart = this.pose;
    this.poseId = poseId;
    this.flightProgress = 0;
    this.flightDuration = seconds;
  }

  jumpTo(poseId: CameraPoseId): void {
    this.poseId = poseId;
    this.pose = this.getTargetPose();
    this.flightProgress = 1;
    this.manual.longitude = 0;
    this.manual.latitude = 0;
    this.manual.zoom = 0;
  }

  resize(viewport: Viewport): void {
    const changedLayout = viewport.isNarrow !== this.viewport.isNarrow;
    this.viewport = viewport;
    this.camera.aspect = viewport.aspect;
    this.camera.updateProjectionMatrix();
    if (changedLayout && this.poseId !== "name") this.flyTo(this.poseId, 1.2);
  }

  movePointer(x: number, y: number): void {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  startDrag(): void {
    this.isDragging = true;
  }

  drag(deltaX: number, deltaY: number): void {
    if (!this.isDragging || this.poseId !== "exploring") return;
    this.spinSpeed = -deltaX * DRAG_DEGREES_PER_PIXEL;
    this.manual.longitude += this.spinSpeed;
    this.manual.latitude = clamp(this.manual.latitude + deltaY * DRAG_DEGREES_PER_PIXEL, -55, 65);
  }

  endDrag(): void {
    this.isDragging = false;
  }

  zoom(amount: number): void {
    if (this.poseId === "exploring") this.manual.zoom = clamp(this.manual.zoom + amount, -0.55, 0.6);
  }

  /** Cada seção em órbita assume a câmera aos poucos, conforme a sua presença. */
  update(deltaSeconds: number, sectionViews: readonly SectionCameraView[]): void {
    this.sectionViews = sectionViews;
    if (this.flightProgress < 1) this.advanceFlight(deltaSeconds);
    else this.drift(deltaSeconds);

    const ease = easeFactor(deltaSeconds, 2.4);
    this.smoothPointer.x += (this.pointer.x - this.smoothPointer.x) * ease;
    this.smoothPointer.y += (this.pointer.y - this.smoothPointer.y) * ease;
    this.placeCamera();
    this.sectionViews.forEach((view) => this.approachSection(view));
    this.rotateSky();
  }

  private getTargetPose(): CameraPose {
    const { wide, narrow } = cameraPosesData[this.poseId];
    return this.viewport.isNarrow ? narrow : wide;
  }

  private advanceFlight(deltaSeconds: number): void {
    this.flightProgress = Math.min(1, this.flightProgress + deltaSeconds / this.flightDuration);
    const progress = smootherStep(this.flightProgress);
    this.pose = interpolatePose(this.flightStart, this.getTargetPose(), progress);
    if (this.poseId === "exploring") return;
    this.manual.longitude = lerp(this.manualAtFlightStart.longitude, 0, progress);
    this.manual.latitude = lerp(this.manualAtFlightStart.latitude, 0, progress);
    this.manual.zoom = lerp(this.manualAtFlightStart.zoom, 0, progress);
  }

  private drift(deltaSeconds: number): void {
    if (this.prefersReducedMotion || this.isDragging) return;
    const drift = deltaSeconds * IDLE_DRIFT[this.poseId];
    if (this.poseId === "exploring") {
      this.manual.longitude += this.spinSpeed + drift;
      this.spinSpeed *= Math.exp(-deltaSeconds * 3);
    } else {
      this.pose = { ...this.pose, longitude: this.pose.longitude + drift };
    }
  }

  private get pointerInfluence(): number {
    return this.prefersReducedMotion || this.poseId === "name" ? 0 : 1;
  }

  private placeCamera(): void {
    const { camera, pose, manual, smoothPointer, pointerInfluence } = this;
    const position = toGlobePosition(
      {
        latitude: clamp(
          pose.latitude + manual.latitude + smoothPointer.y * 1.6 * pointerInfluence,
          -80,
          80,
        ),
        longitude: pose.longitude + manual.longitude + smoothPointer.x * 2.4 * pointerInfluence,
      },
      pose.distance * (1 + manual.zoom),
    );
    camera.position.copy(position);
    camera.lookAt(0, 0, 0);
    camera.rotateX(MathUtils.degToRad(pose.tilt));
    const distance = position.length();
    camera.near = distance < 1.4 ? 0.002 + (distance - 1) * 0.1 : 0.05;
    this.updateProjection(pose.offsetX, pose.offsetY);
  }

  /** Mistura as duas câmeras, com a altura em escala logarítmica para não atravessar o chão. */
  private approachSection({ position, quaternion, offset, presence }: SectionCameraView): void {
    const { camera, viewOffset } = this;
    const altitude = Math.exp(
      lerp(Math.log(camera.position.length() - 1), Math.log(position.length() - 1), presence),
    );
    camera.position
      .normalize()
      .lerp(position.clone().normalize(), presence)
      .normalize()
      .multiplyScalar(1 + altitude);
    camera.quaternion.slerp(quaternion, presence);
    camera.near = SECTION_NEAR_PLANE;
    this.updateProjection(
      lerp(viewOffset.x, offset.x, presence),
      lerp(viewOffset.y, offset.y, presence),
    );
  }

  /** Desloca o centro da imagem para abrir espaço aos textos. */
  private updateProjection(offsetX: number, offsetY: number): void {
    const { camera } = this;
    this.viewOffset = { x: offsetX, y: offsetY };
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -offsetX;
    camera.projectionMatrix.elements[9] = -offsetY;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  /** O céu gira por conta própria, para Andrômeda ficar no lugar certo em cada cena. */
  private rotateSky(): void {
    const { pose, manual, skyMatrix, stepMatrix, sectionViews } = this;
    this.aimSky({ x: pose.skyX, y: pose.skyY }, { x: pose.offsetX, y: pose.offsetY });
    skyMatrix
      .multiply(stepMatrix.makeRotationX(MathUtils.degToRad(manual.latitude)))
      .multiply(stepMatrix.makeRotationY(MathUtils.degToRad(-manual.longitude)));

    for (const sectionView of sectionViews) {
      this.skyOrientation.setFromRotationMatrix(skyMatrix);
      this.aimSky(sectionView.sky, sectionView.offset);
      this.sectionSkyOrientation.setFromRotationMatrix(skyMatrix);
      skyMatrix.makeRotationFromQuaternion(
        this.skyOrientation.slerp(this.sectionSkyOrientation, sectionView.presence),
      );
    }
    this.skyRotation.setFromMatrix4(skyMatrix);
  }

  /** Gira o céu até Andrômeda ficar no ponto pedido da tela. */
  private aimSky(
    sky: Readonly<{ x: number; y: number }>,
    offset: Readonly<{ x: number; y: number }>,
  ): void {
    const { smoothPointer, pointerInfluence, skyMatrix, stepMatrix } = this;
    const parallax = -0.02 * pointerInfluence;
    const x =
      (sky.x - offset.x + smoothPointer.x * parallax) * this.viewport.aspect * HALF_VIEW_TANGENT;
    const y = (sky.y - offset.y + smoothPointer.y * parallax) * HALF_VIEW_TANGENT;
    skyMatrix
      .makeRotationY(-Math.atan(x))
      .multiply(stepMatrix.makeRotationX(Math.atan(y / Math.hypot(1, x))));
  }
}
