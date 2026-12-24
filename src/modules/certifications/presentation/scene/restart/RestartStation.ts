import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  SphereGeometry,
  TorusGeometry,
  type Matrix4,
  type Texture,
} from "three";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightDust } from "@/shared/three/station/light-dust";
import { createMetalMesh } from "@/shared/three/station/metal";
import {
  OrbitalStation,
  type DetailTarget,
  type StationFrame,
} from "@/shared/three/station/OrbitalStation";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";
import type { StationContext } from "@/shared/three/station/station-context";
import { createAntennaParts } from "../satellite/antenna-parts";
import { CredentialBadge } from "../satellite/CredentialBadge";
import { satelliteColors } from "../satellite/satellite-colors";
import {
  createAchievementHalo,
  createBeacons,
  createGroundSignal,
} from "../satellite/satellite-lights";
import { createSatelliteMaterials } from "../satellite/satellite-materials";
import { SolarWing } from "../satellite/SolarWing";
import dockingDust from "./shaders/docking-dust.chunk.glsl";

interface Credential {
  slug: string;
  image: Texture;
}

export interface RestartStationImages {
  graduate: Credential;
  /** Certificado em folha do programa de IA e No Code. */
  certificate: Credential;
}

const CLICKABLE_OPACITY = 0.6;
const LIGHT_COLOR: Rgb = [1, 0.66, 0.34];
const CERTIFICATE_WIDTH = 0.75;
const CERTIFICATE_RATIO = 736 / 1046;
const QUARTER_TURN = Math.PI / 2;

/** Cilindro deitado, no sentido da órbita. */
function createLyingCylinder(radius: number, length: number, segments: number) {
  return rotated(new CylinderGeometry(radius, radius, length, segments), 0, 0, QUARTER_TURN);
}

function createFoilParts(): ColoredPart[] {
  const color = satelliteColors.gold;
  return [
    { geometry: placed(createLyingCylinder(0.17, 0.44, 28), -0.44, 0.04, -0.3), color },
    { geometry: placed(new BoxGeometry(0.56, 0.34, 0.24), 0.4, 0.04, -0.28), color },
  ];
}

/** Túnel de acoplamento entre os módulos, janelas e a moldura do certificado. */
function createMetalParts(): ColoredPart[] {
  const { steel, darkSteel, cyanLight, windowLight } = stationColors;
  const dockingRings = [0, 1, 2].map((index) => ({
    geometry: placed(
      rotated(new TorusGeometry(0.105, 0.012, 8, 30), 0, QUARTER_TURN),
      -0.14 + index * 0.08,
      0.04,
      -0.3,
    ),
    color: index === 1 ? cyanLight : darkSteel,
  }));
  const windows = Array.from({ length: 5 }, (_, index) => ({
    geometry: placed(new BoxGeometry(0.04, 0.04, 0.02), 0.2 + index * 0.1, 0.215, -0.2),
    color: windowLight,
  }));
  const cornerLights = [0.03, 0.81].flatMap((x) =>
    [-0.22, 0.34].map((y) => ({
      geometry: placed(new SphereGeometry(0.015, 8, 6), x, y, 0),
      color: satelliteColors.amberLight,
    })),
  );
  return [
    { geometry: placed(createLyingCylinder(0.09, 0.3, 18), -0.06, 0.04, -0.3), color: steel },
    ...dockingRings,
    ...windows,
    ...createAntennaParts(0.52, 0.3, -0.28),
    { geometry: placed(new BoxGeometry(0.8, 0.575, 0.03), 0.42, 0.06, -0.03), color: steel },
    { geometry: placed(new BoxGeometry(0.77, 0.545, 0.012), 0.42, 0.06, -0.008), color: darkSteel },
    ...cornerLights,
  ];
}

/** AWS re/Start: dois módulos acoplados, um com o selo e outro com o certificado. */
export class RestartStation extends OrbitalStation {
  private readonly satellite = new Group();
  private readonly badges: readonly CredentialBadge[];
  private readonly wings: readonly SolarWing[];

  constructor(context: StationContext, placement: Matrix4, images: RestartStationImages) {
    super(context, placement);
    const { opacity } = this;
    const { metal, goldFoil } = createSatelliteMaterials(context, opacity);
    this.badges = [
      new CredentialBadge(context, opacity, {
        ...images.graduate,
        shape: "cutout",
        position: [-0.46, 0.05, 0.02],
        size: [0.7, 0.7],
      }),
      new CredentialBadge(context, opacity, {
        ...images.certificate,
        shape: "sheet",
        position: [0.42, 0.06, 0.004],
        size: [CERTIFICATE_WIDTH, CERTIFICATE_WIDTH * CERTIFICATE_RATIO],
      }),
    ];
    const upperWing = { side: 1, start: 0.05, panelCount: 2, panelSize: [0.26, 0.3] } as const;
    const lowerWing = { ...upperWing, side: -1, panelCount: 1 } as const;
    this.wings = [upperWing, lowerWing].map(
      (options) => new SolarWing(context, opacity, metal, options),
    );
    this.satellite.add(
      createMetalMesh(createMetalParts(), metal),
      createMetalMesh(createFoilParts(), goldFoil),
      this.createWingMount(this.wings[0], 0.22),
      this.createWingMount(this.wings[1], -0.14),
      ...this.badges.map(({ object }) => object),
      ...createBeacons(context, opacity, [
        { position: [-0.44, 0.8, -0.3], color: [1, 0.4, 0.3] },
        { position: [0.52, 0.58, -0.3], color: [0.4, 1, 0.7] },
      ]),
    );
    this.object.add(
      createAchievementHalo(context, opacity, {
        position: [-0.46, 0.08, -0.1],
        size: 1.15,
        color: LIGHT_COLOR,
      }),
      createGroundSignal(context, opacity, LIGHT_COLOR),
      this.satellite,
      createLightDust(context, {
        motion: dockingDust,
        count: context.isCompact ? 20 : 50,
        color: [1, 0.72, 0.42],
        size: 7,
        opacity,
      }),
    );
    this.addLabel({
      title: "AWS re/Start",
      detail: "Graduate",
      position: [-0.46, -0.52, 0.2],
      width: 0.66,
    });
    this.addLabel({
      title: "IA e No Code",
      detail: "270 horas",
      position: [0.42, -0.42, 0.2],
      width: 0.66,
    });
  }

  override get detailTargets(): readonly DetailTarget[] {
    return this.opacity.value > CLICKABLE_OPACITY ? this.badges.map(({ target }) => target) : [];
  }

  protected animate(frame: StationFrame): void {
    const { time, prefersReducedMotion } = frame;
    const sway = prefersReducedMotion ? 0 : 1;
    this.wings.forEach((wing) => wing.unfold(prefersReducedMotion ? 1 : this.opacity.value));
    this.satellite.rotation.set(
      Math.sin(time * 0.41) * 0.05 * sway,
      Math.sin(time * 0.29) * 0.13 * sway,
      Math.sin(time * 0.23) * 0.03 * sway,
    );
    this.satellite.position.y = Math.sin(time * 0.5) * 0.014 * sway;
    this.badges.forEach((badge) => badge.update(frame));
  }

  /** Neste satélite, as asas se abrem para cima e para baixo. */
  private createWingMount(wing: SolarWing, y: number): Group {
    const mount = new Group();
    mount.position.set(-0.44, y, -0.3);
    mount.rotation.z = QUARTER_TURN;
    mount.add(wing.object);
    return mount;
  }
}
