import { Group, Vector2, Vector3, type BufferGeometry, type IUniform } from "three";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { createAnimalGeometry } from "./animal-geometry";
import { dolphinShape } from "./animal-shapes-data";
import { getAirborneSeconds, LeapingAnimal, type LeapMotion } from "./LeapingAnimal";
import { Splash } from "./WaterSpray";

/** Ponto do mar e rumo, em (x, z), de quem passa por ele. */
export interface SwimPath {
  position: Vector3;
  heading: Vector2;
}

const DOLPHIN_LENGTHS = [2.3, 2, 2.2] as const;
const SIDE_OFFSETS = [0, 1.1, -0.8] as const;
const SPACING = 1.25;

class Dolphin {
  readonly object = new Group();
  private readonly body: LeapingAnimal;
  private readonly takeOffSplash: Splash;
  private readonly landingSplash: Splash;
  private readonly origin = new Vector3();
  private readonly landingPoint = new Vector3();
  private motion: LeapMotion = { forwardSpeed: 3.3, upwardSpeed: 5, gravity: 8.2 };
  private elapsed = 99;

  constructor(
    geometry: BufferGeometry,
    uniforms: SalvadorUniforms,
    pixelScale: IUniform<number>,
    options: { length: number; isCompact: boolean },
  ) {
    const { length, isCompact } = options;
    this.body = new LeapingAnimal(geometry, uniforms, length);
    this.takeOffSplash = new Splash(uniforms, pixelScale, {
      dropCount: isCompact ? 26 : 46,
      strength: 0.62,
    });
    this.landingSplash = new Splash(uniforms, pixelScale, {
      dropCount: isCompact ? 34 : 60,
      strength: 0.95,
    });
    this.object.add(this.body.object, this.takeOffSplash.object, this.landingSplash.object);
  }

  leap(origin: Vector3, heading: Vector2, motion: LeapMotion, delay: number): void {
    const distance = motion.forwardSpeed * getAirborneSeconds(motion);
    this.motion = motion;
    this.elapsed = -delay;
    this.origin.copy(origin);
    this.landingPoint.set(origin.x + heading.x * distance, 0, origin.z + heading.y * distance);
    this.body.launch(origin, heading, motion);
  }

  update(deltaSeconds: number): void {
    this.elapsed += deltaSeconds;
    const { elapsed } = this;
    const airborneSeconds = getAirborneSeconds(this.motion);
    this.body.elapsed = elapsed;
    this.body.object.visible = elapsed > -0.9 && elapsed < airborneSeconds + 1.1;
    this.takeOffSplash.show(this.origin, elapsed + 0.28, 2.28);
    this.landingSplash.show(this.landingPoint, elapsed - airborneSeconds + 0.22, 2.82);
  }
}

/** Três golfinhos que saltam juntos de tempos em tempos. */
export class DolphinPod {
  readonly object = new Group();
  private readonly dolphins: Dolphin[];
  private secondsUntilLeap = 2.5;
  private leapCount = 0;

  constructor(uniforms: SalvadorUniforms, pixelScale: IUniform<number>, isCompact: boolean) {
    const geometry = createAnimalGeometry(dolphinShape);
    this.dolphins = DOLPHIN_LENGTHS.map(
      (length) => new Dolphin(geometry, uniforms, pixelScale, { length, isCompact }),
    );
    this.object.add(...this.dolphins.map(({ object }) => object));
  }

  /** `getPath` escolhe o lugar de cada salto, alternando os lados da tela. */
  update(deltaSeconds: number, canLeap: boolean, getPath: (leap: number) => SwimPath): void {
    if (canLeap) {
      this.secondsUntilLeap -= deltaSeconds;
      if (this.secondsUntilLeap < 0) this.leapTogether(getPath(this.leapCount++));
    }
    this.dolphins.forEach((dolphin) => dolphin.update(deltaSeconds));
  }

  private leapTogether({ position, heading }: SwimPath): void {
    this.secondsUntilLeap = 6.5 + Math.random() * 2.5;
    const forward = new Vector3(heading.x, 0, heading.y);
    const sideways = new Vector3(-heading.y, 0, heading.x);
    this.dolphins.forEach((dolphin, i) => {
      const origin = position
        .clone()
        .addScaledVector(forward, -i * SPACING)
        .addScaledVector(sideways, SIDE_OFFSETS[i]);
      const motion: LeapMotion = {
        forwardSpeed: 3.3,
        upwardSpeed: 5 - i * 0.35,
        gravity: 8.2,
        roll: (Math.random() - 0.5) * 0.5,
      };
      dolphin.leap(origin, heading, motion, i * 0.38 + Math.random() * 0.12);
    });
  }
}
