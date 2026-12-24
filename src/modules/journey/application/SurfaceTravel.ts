import type { Timeline } from "@/shared/time/Timeline";
import type { CameraPoseId } from "../domain/camera-pose";
import type { JourneyCamera, JourneySound } from "./ports";

/** Lugares na superfície do planeta, cada um com a própria cena. */
export type SurfacePlace = "salvador" | "datacenter";

/** Onde a câmera está: no espaço, em volta do planeta, ou em um lugar da superfície. */
export type JourneyPlace = "space" | SurfacePlace;

export interface SurfaceTravelDependencies {
  timeline: Timeline;
  camera: JourneyCamera;
  sound: JourneySound;
  stages: Readonly<Record<SurfacePlace, { depart: (seconds: number) => void }>>;
  prefersReducedMotion: boolean;
}

/** Logo acima das nuvens de cada lugar, onde a câmera reaparece ao sair dele. */
const ascentPoses: Readonly<Record<SurfacePlace, CameraPoseId>> = {
  salvador: "ascent",
  datacenter: "sao-paulo-ascent",
};
const CLIMB_SECONDS = 6.4;
/** Nuvens antes do fim da subida, para a cena mudar escondida. */
const LAUNCH_VEIL_SECONDS = 2;
const SKIPPED_LAUNCH_SECONDS = 1.1;

/** Troca entre o espaço e a superfície, sempre escondida pelas nuvens. */
export class SurfaceTravel {
  place: JourneyPlace = "space";
  /** Nuvens cobrem a tela enquanto a cena muda. */
  isVeiled = false;
  /** O que fazer depois de subir. Existe só durante a subida. */
  private continuation: (() => void) | null = null;
  private isLaunchUnderway = false;

  constructor(private readonly deps: SurfaceTravelDependencies) {}

  get isOnSurface(): boolean {
    return this.place !== "space";
  }

  get isLeaving(): boolean {
    return this.continuation !== null;
  }

  /** A câmera está saindo pela fibra óptica, em vez de subir pelas nuvens. */
  get isLaunching(): boolean {
    return this.isLaunchUnderway;
  }

  arriveAt(place: SurfacePlace): void {
    this.place = place;
    this.isVeiled = false;
    this.deps.sound.setAmbience(place);
  }

  /** Se a pessoa mudar de ideia durante a subida, vale o último pedido. */
  redirect(continueJourney: () => void): void {
    this.continuation = continueJourney;
  }

  /** Sobe pelas nuvens e só então segue para o próximo destino. */
  leave(continueJourney: () => void): void {
    const { place } = this;
    if (place === "space") return;
    const { timeline, sound, stages, prefersReducedMotion } = this.deps;
    this.continuation = continueJourney;
    sound.playTravel();
    if (!prefersReducedMotion) stages[place].depart(CLIMB_SECONDS);
    timeline.after(prefersReducedMotion ? 0.05 : 2.5, () => {
      this.isVeiled = true;
    });
    timeline.after(prefersReducedMotion ? 0.9 : 4.1, () => this.reachSpace());
  }

  /** Acompanha a saída pela fibra óptica, que já começou, e segue viagem quando ela terminar. */
  leaveByLaunch(seconds: number, continueJourney: () => void): void {
    const { timeline, sound } = this.deps;
    this.continuation = continueJourney;
    this.isLaunchUnderway = true;
    timeline.after(seconds - LAUNCH_VEIL_SECONDS, () => {
      this.isVeiled = true;
      sound.playTravel();
    });
    timeline.after(seconds, () => this.reachSpace());
  }

  /** Cobre a tela de nuvens e chega ao espaço sem esperar o fim da saída. */
  skipLaunch(): void {
    this.isVeiled = true;
    this.deps.timeline.after(SKIPPED_LAUNCH_SECONDS, () => this.reachSpace());
  }

  private reachSpace(): void {
    const { place, continuation } = this;
    if (place === "space") return;
    this.continuation = null;
    this.isLaunchUnderway = false;
    this.isVeiled = false;
    this.place = "space";
    this.deps.sound.setAmbience("space");
    this.deps.camera.jumpTo(ascentPoses[place]);
    continuation?.();
  }
}
