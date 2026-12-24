import {
  Group,
  MathUtils,
  Vector3,
  type Matrix3,
  type PerspectiveCamera,
  type Texture,
  type WebGLRenderer,
} from "three";
import type { FrameContext } from "@/shared/three/frame-context";
import { bakePlanetMap } from "./bake-planet-map";
import { PlanetDisc, type DiscPlacement } from "./PlanetDisc";
import { planetsData, type Planet, type PlanetId } from "./planets-data";

const DISTANT_RENDER_ORDER = 28;
const CLOSE_RENDER_ORDER = 31;
/** Some ao chegar perto do cabeçalho e fora das bordas. */
const SCREEN_LIMIT = { x: 1.1, y: 0.82 };

interface DistantPlanet {
  disc: PlanetDisc;
  direction: Vector3;
  radius: number;
}

export interface SolarSystemView {
  /** Planeta que a pessoa escolheu ver de perto, ou null. */
  chosenPlanet: PlanetId | null;
  closePlacement: DiscPlacement;
  showsDistantPlanets: boolean;
  skyRotation: Matrix3;
}

function toSkyDirection({ yaw, pitch }: { yaw: number; pitch: number }): Vector3 {
  const [yawAngle, pitchAngle] = [MathUtils.degToRad(yaw), MathUtils.degToRad(pitch)];
  return new Vector3(
    Math.sin(yawAngle) * Math.cos(pitchAngle),
    Math.sin(pitchAngle),
    -Math.cos(yawAngle) * Math.cos(pitchAngle),
  );
}

/** Os outros planetas: pequenos no céu ao fundo e, um por vez, de perto. */
export class SolarSystem {
  readonly object = new Group();
  private readonly maps = new Map<PlanetId, Texture>();
  private readonly closeDiscs = new Map<PlanetId, PlanetDisc>();
  private readonly distantPlanets: DistantPlanet[] = [];
  private readonly mapWidth: number;

  constructor(isCompact: boolean) {
    this.mapWidth = isCompact ? 1024 : 2048;
  }

  /** Prepara um planeta por vez, nas pausas da viagem, para não pesar na abertura. */
  async prepare(renderer: WebGLRenderer, waitForPause: () => Promise<void>): Promise<void> {
    const distantFirst = [...planetsData].sort(
      (a, b) => Number(Boolean(b.distantView)) - Number(Boolean(a.distantView)),
    );
    for (const planet of distantFirst) {
      await waitForPause();
      this.add(planet, bakePlanetMap(renderer, planet.id, this.mapWidth));
    }
  }

  /** Planeta de perto que está em cena, para a legenda. */
  get closePlanet(): PlanetDisc | null {
    for (const disc of this.closeDiscs.values()) if (disc.labelAnchor) return disc;
    return null;
  }

  update({ camera, deltaSeconds, viewport }: FrameContext, view: SolarSystemView): void {
    /* o próximo planeta só entra depois de o anterior sair */
    const isPlaceFree = [...this.closeDiscs].every(
      ([id, disc]) => id === view.chosenPlanet || disc.isHidden,
    );
    this.closeDiscs.forEach((disc, id) => {
      const isInPlace = id === view.chosenPlanet && isPlaceFree;
      disc.update(deltaSeconds, viewport.aspect, isInPlace ? view.closePlacement : null);
    });
    this.distantPlanets.forEach(({ disc, direction, radius }) => {
      const point = view.showsDistantPlanets
        ? this.project(direction, view.skyRotation, camera)
        : null;
      disc.update(deltaSeconds, viewport.aspect, point && { ...point, radius }, { speed: 0.5 });
    });
  }

  dispose(): void {
    this.maps.forEach((map) => map.dispose());
  }

  private add(planet: Planet, map: Texture): void {
    this.maps.set(planet.id, map);
    const closeDisc = new PlanetDisc(planet, map, CLOSE_RENDER_ORDER);
    this.closeDiscs.set(planet.id, closeDisc);
    this.object.add(closeDisc.object);
    if (!planet.distantView) return;
    const disc = new PlanetDisc(planet, map, DISTANT_RENDER_ORDER);
    this.distantPlanets.push({
      disc,
      direction: toSkyDirection(planet.distantView),
      radius: planet.distantView.radius,
    });
    this.object.add(disc.object);
  }

  private project(
    direction: Vector3,
    skyRotation: Matrix3,
    camera: PerspectiveCamera,
  ): { x: number; y: number } | null {
    const point = direction.clone().applyMatrix3(skyRotation);
    if (point.z > -0.05) return null;
    point.applyMatrix4(camera.projectionMatrix);
    const isOnScreen = Math.abs(point.x) < SCREEN_LIMIT.x && Math.abs(point.y) < SCREEN_LIMIT.y;
    return isOnScreen ? { x: point.x, y: point.y } : null;
  }
}
