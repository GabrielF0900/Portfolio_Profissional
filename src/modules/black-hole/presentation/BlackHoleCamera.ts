import { MathUtils, Matrix3, PerspectiveCamera, Vector2, Vector3 } from "three";
import { clamp, easeFactor, lerp } from "@/shared/math/interpolation";
import type { Viewport } from "@/shared/three/frame-context";
import { CRITICAL_IMPACT } from "../domain/light-paths";

const FIELD_OF_VIEW = 34;
/** Distâncias em raios do horizonte de eventos. */
const FAR_AWAY = 190;
const WIDE_DISTANCE = 27;
const NARROW_DISTANCE = 47;
/** Vista rasante, em graus: é ela que mostra a luz do disco passando por cima da sombra. */
const VIEW_LATITUDE = 9;
const LATITUDE_LIMITS = { lowest: 3, highest: 62 };
/** Inclinação da cena na tela, em graus. Em pé, o disco segue a diagonal e cabe inteiro. */
const WIDE_ROLL = -13;
const NARROW_ROLL = -34;

export interface CameraControls {
  /** Giro e aproximação dados pela pessoa, em graus e de -1 a 1. */
  rotation: Readonly<{ longitude: number; latitude: number; zoom: number }>;
  pointer: Readonly<{ x: number; y: number }>;
}

/** Câmera que chega de longe e depois gira em volta do buraco negro. */
export class BlackHoleCamera {
  readonly camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 400);
  readonly basis = new Matrix3();
  readonly tangent = new Vector2(1, 1);
  readonly offset = new Vector2();
  private readonly center = new Vector3();
  private latitude = VIEW_LATITUDE;

  /** `arrival` vai de 0, longe, a 1, no ponto de observação. */
  update(
    deltaSeconds: number,
    arrival: number,
    viewport: Viewport,
    { rotation, pointer }: CameraControls,
  ): void {
    const { camera } = this;
    const nearby = (viewport.isNarrow ? NARROW_DISTANCE : WIDE_DISTANCE) * (1 - rotation.zoom * 0.4);
    const distance = Math.exp(lerp(Math.log(FAR_AWAY), Math.log(nearby), arrival));
    const targetLatitude = clamp(
      VIEW_LATITUDE + rotation.latitude + pointer.y * 2,
      LATITUDE_LIMITS.lowest,
      LATITUDE_LIMITS.highest,
    );
    this.latitude += (targetLatitude - this.latitude) * easeFactor(deltaSeconds, 5);
    const longitude = MathUtils.degToRad(rotation.longitude + pointer.x * 4 - (1 - arrival) * 55);
    const latitude = MathUtils.degToRad(this.latitude);

    camera.position
      .set(
        Math.sin(longitude) * Math.cos(latitude),
        Math.sin(latitude),
        Math.cos(longitude) * Math.cos(latitude),
      )
      .multiplyScalar(distance);
    camera.lookAt(this.center);
    camera.rotateZ(MathUtils.degToRad(viewport.isNarrow ? NARROW_ROLL : WIDE_ROLL));
    this.offset.set(0, viewport.isNarrow ? 0.12 : 0.1);
    this.updateProjection(viewport);
  }

  /** Ponto da tela na parte de cima da sombra, longe do disco. */
  get shadowTop(): { x: number; y: number } {
    const radius = CRITICAL_IMPACT / (this.camera.position.length() * this.tangent.y);
    return { x: this.offset.x, y: this.offset.y + radius * 0.42 };
  }

  private updateProjection({ aspect }: Viewport): void {
    const { camera, offset } = this;
    camera.aspect = aspect;
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -offset.x;
    camera.projectionMatrix.elements[9] = -offset.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    this.basis.setFromMatrix4(camera.matrixWorld);
    const tangent = Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
    this.tangent.set(tangent * aspect, tangent);
  }
}
