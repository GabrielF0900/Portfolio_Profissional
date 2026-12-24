import { Group, MathUtils, Mesh, ShaderMaterial, Vector3, type BufferGeometry } from "three";
import { clamp } from "@/shared/math/interpolation";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import type { FrameContext } from "@/shared/three/frame-context";
import type { SpaceUniforms } from "../space-uniforms";
import { createRockGeometry } from "./create-rock-geometry";
import rockFragment from "./shaders/rock.frag.glsl";
import rockVertex from "./shaders/rock.vert.glsl";

const DEBRIS_PER_ROCK = 5;
const TRAVEL_AXIS = new Vector3(1, 0, 0);

const randomCentered = () => Math.random() - 0.5;
const randomSign = () => (Math.random() < 0.5 ? -1 : 1);

/** Uma rocha grande, com pedaços menores atrás, que cruza a tela uma vez de cada vez. */
class RockFlight {
  readonly object = new Group();
  private readonly material: ShaderMaterial;
  private readonly spins = new Map<Mesh, Vector3>();
  private readonly start = new Vector3();
  private readonly end = new Vector3();
  private progress = -1;
  private duration = 1;

  constructor(
    space: SpaceUniforms,
    mainGeometry: BufferGeometry,
    debrisGeometry: BufferGeometry,
    private secondsUntilNext: number,
  ) {
    this.material = new ShaderMaterial({
      uniforms: { ...space, uOpacity: { value: 0 } },
      transparent: true,
      vertexShader: rockVertex,
      fragmentShader: rockFragment,
    });

    this.addPiece(mainGeometry, 1, new Vector3());
    for (let i = 0; i < DEBRIS_PER_ROCK; i++) {
      this.addPiece(
        debrisGeometry,
        0.08 + Math.random() * 0.16,
        new Vector3(-1.6 - Math.random() * 2.6, randomCentered() * 2.2, randomCentered() * 2),
      );
    }
    this.object.visible = false;
  }

  update(frame: FrameContext, canAppear: boolean): void {
    if (this.progress >= 0) this.advance(frame.deltaSeconds);
    else if (canAppear) this.waitForLaunch(frame);

    const opacity = this.material.uniforms.uOpacity;
    const isFading = !canAppear || this.progress < 0;
    opacity.value = clamp(opacity.value + (isFading ? -1 : 1) * frame.deltaSeconds * 0.8);
    this.object.visible = opacity.value > 0.004;
    if (!canAppear && opacity.value === 0) this.progress = -1;
  }

  private addPiece(geometry: BufferGeometry, scale: number, position: Vector3): void {
    const piece = new Mesh(geometry, this.material);
    piece.scale.setScalar(scale);
    piece.position.copy(position);
    this.spins.set(piece, new Vector3(randomCentered(), randomCentered(), randomCentered()));
    this.object.add(piece);
  }

  private waitForLaunch(frame: FrameContext): void {
    this.secondsUntilNext -= frame.deltaSeconds;
    if (this.secondsUntilNext < 0) this.launch(frame);
  }

  /** Escolhe um caminho de um lado ao outro da tela, entre a câmera e o planeta. */
  private launch({ camera, viewport }: FrameContext): void {
    const depth = (camera.position.length() - 1) * (0.42 + Math.random() * 0.26);
    const halfHeight = depth * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const outsideScreen = halfHeight * viewport.aspect * 1.5 + depth * 0.1;
    const side = randomSign();
    const height = randomSign() * (0.35 + Math.random() * 0.4);

    this.start
      .set(side * outsideScreen, height * halfHeight, -depth)
      .applyMatrix4(camera.matrixWorld);
    this.end
      .set(
        -side * outsideScreen,
        (height - 0.15 - Math.random() * 0.4) * halfHeight,
        -depth * (0.8 + Math.random() * 0.5),
      )
      .applyMatrix4(camera.matrixWorld);

    this.object.scale.setScalar(halfHeight * (0.058 + Math.random() * 0.04));
    this.object.quaternion.setFromUnitVectors(
      TRAVEL_AXIS,
      this.end.clone().sub(this.start).normalize(),
    );
    this.duration = 15 + Math.random() * 6;
    this.progress = 0;
  }

  private advance(deltaSeconds: number): void {
    this.progress += deltaSeconds / this.duration;
    this.object.position.lerpVectors(this.start, this.end, this.progress);
    this.spins.forEach((spin, piece) => {
      piece.rotation.x += spin.x * deltaSeconds;
      piece.rotation.y += spin.y * deltaSeconds;
      piece.rotation.z += spin.z * deltaSeconds;
    });
    if (this.progress > 1) {
      this.progress = -1;
      this.secondsUntilNext = 6 + Math.random() * 9;
    }
  }
}

/** Rochas que passam no espaço, iluminadas pelo Sol. */
export class DriftingRocks {
  readonly object = new Group();
  private readonly flights: RockFlight[];

  constructor(space: SpaceUniforms, isCompact: boolean) {
    this.flights = Array.from(
      { length: isCompact ? 1 : 2 },
      (_, i) =>
        new RockFlight(
          space,
          createRockGeometry(3 + i * 7, isCompact ? 5 : 9),
          createRockGeometry(20 + i, 3),
          3 + i * 11,
        ),
    );
    this.object.add(...this.flights.map((flight) => flight.object));
    disableFrustumCulling(this.object);
  }

  update(frame: FrameContext, canAppear: boolean): void {
    this.flights.forEach((flight) => flight.update(frame, canAppear));
  }
}
