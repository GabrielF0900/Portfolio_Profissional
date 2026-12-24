import { Group, Vector3, type IUniform } from "three";
import type { SalvadorUniforms } from "../salvador-uniforms";
import { createAnimalGeometry } from "./animal-geometry";
import { humpbackWhaleShape } from "./animal-shapes-data";
import type { SwimPath } from "./DolphinPod";
import { getAirborneSeconds, LeapingAnimal, type LeapMotion } from "./LeapingAnimal";
import { Splash, WhaleBlow } from "./WaterSpray";

const LENGTH = 12.5;
const CYCLE_SECONDS = 27;
const BLOW_SECONDS = 4.5;
const SPLASH_SECONDS = 6;

interface WhaleAct {
  /** Intervalo do ciclo em que o ato acontece. */
  from: number;
  until: number;
  /** Instante em que o corpo sai da água. */
  launchTime: number;
  /** Distância do ponto central do trajeto e profundidade na saída. */
  offset: number;
  depth: number;
  motion: LeapMotion;
}

const firstBreath: WhaleAct = {
  from: 0,
  until: 7,
  launchTime: 2.6,
  offset: -7,
  depth: -0.5,
  motion: { forwardSpeed: 3.1, upwardSpeed: 1.55, gravity: 1.05, stiffness: 0.5 },
};
const breach: WhaleAct = {
  from: 7,
  until: 14,
  launchTime: 8.8,
  offset: -5.6,
  depth: 0,
  motion: { forwardSpeed: 3.9, upwardSpeed: 8.1, gravity: 6.2, roll: 1.7, stiffness: 0.82 },
};
const finalDive: WhaleAct = {
  from: 14,
  until: 22,
  launchTime: 17.4,
  offset: -4,
  depth: -0.9,
  motion: { forwardSpeed: 2.6, upwardSpeed: 2.5, gravity: 1.7, stiffness: 0.45 },
};
const acts = [firstBreath, breach, finalDive] as const;
const blows = [
  { time: 2.9, offset: -3.4 },
  { time: 17.2, offset: -1.4 },
] as const;

/** Baleia-jubarte: respira, salta, respira de novo e mergulha mostrando a cauda. */
export class HumpbackWhale {
  readonly object = new Group();
  private readonly body: LeapingAnimal;
  private readonly takeOffSplash: Splash;
  private readonly landingSplash: Splash;
  private readonly blow: WhaleBlow;
  private elapsed = 0;
  private path: SwimPath | null = null;

  constructor(uniforms: SalvadorUniforms, pixelScale: IUniform<number>, isCompact: boolean) {
    this.body = new LeapingAnimal(createAnimalGeometry(humpbackWhaleShape), uniforms, LENGTH);
    this.takeOffSplash = new Splash(uniforms, pixelScale, {
      dropCount: isCompact ? 40 : 80,
      strength: 3.4,
    });
    this.landingSplash = new Splash(uniforms, pixelScale, {
      dropCount: isCompact ? 70 : 150,
      strength: 5.6,
    });
    this.blow = new WhaleBlow(uniforms, pixelScale);
    this.object.add(
      this.body.object,
      this.takeOffSplash.object,
      this.landingSplash.object,
      this.blow.object,
    );
  }

  /** Sem caminho, a baleia some, a não ser que já esteja no meio do salto. */
  update(deltaSeconds: number, path: SwimPath | null): void {
    const cycleTime = this.elapsed % CYCLE_SECONDS;
    const isBreaching = cycleTime >= breach.from && cycleTime < breach.until;
    if (path) this.path = path;
    else if (!isBreaching) this.path = null;

    this.object.visible = this.path !== null;
    if (!this.path) {
      this.elapsed = 0;
      return;
    }
    this.elapsed += deltaSeconds;
    this.perform(this.elapsed % CYCLE_SECONDS, this.path);
  }

  private perform(cycleTime: number, path: SwimPath): void {
    const act = acts.find(({ from, until }) => cycleTime >= from && cycleTime < until);
    const elapsed = act ? cycleTime - act.launchTime : 0;
    this.body.object.visible =
      act !== undefined && elapsed > -3 && elapsed < getAirborneSeconds(act.motion) + 3;
    if (act) {
      this.body.launch(this.getPoint(path, act.offset, act.depth), path.heading, act.motion);
      this.body.elapsed = elapsed;
    }
    this.updateSplashes(cycleTime, path);

    const currentBlow = blows.find(
      ({ time }) => cycleTime > time && cycleTime < time + BLOW_SECONDS,
    );
    if (!currentBlow) this.blow.hide();
    else {
      const blowhole = this.getPoint(path, currentBlow.offset, 0.7);
      this.blow.show(blowhole, cycleTime - currentBlow.time, BLOW_SECONDS);
    }
  }

  private updateSplashes(cycleTime: number, path: SwimPath): void {
    const elapsed = cycleTime - breach.launchTime;
    const airborneSeconds = getAirborneSeconds(breach.motion);
    const landingOffset = breach.offset + breach.motion.forwardSpeed * airborneSeconds;
    this.takeOffSplash.show(this.getPoint(path, breach.offset, 0), elapsed + 0.45, 4.45);
    this.landingSplash.show(
      this.getPoint(path, landingOffset, 0),
      elapsed - airborneSeconds + 0.75,
      SPLASH_SECONDS,
    );
  }

  private getPoint({ position, heading }: SwimPath, offset: number, height: number): Vector3 {
    return new Vector3(
      position.x + heading.x * offset,
      height,
      position.z + heading.y * offset,
    );
  }
}
