import { CylinderGeometry, Group, SphereGeometry, type Matrix4 } from "three";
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
import { CredentialBadge, type CredentialBadgeOptions } from "../satellite/CredentialBadge";
import { brighten } from "../satellite/satellite-colors";
import {
  createAchievementHalo,
  createBeacons,
  createGroundSignal,
} from "../satellite/satellite-lights";
import { createSatelliteMaterials } from "../satellite/satellite-materials";
import { SolarWing } from "../satellite/SolarWing";
import type { SatelliteBody } from "./satellite-bodies";
import surroundingDust from "./shaders/surrounding-dust.chunk.glsl";

export interface CredentialStationOptions {
  badge: Pick<CredentialBadgeOptions, "slug" | "image">;
  title: string;
  detail: string;
  /** Cor do halo, do sinal e das luzes da moldura. */
  color: Rgb;
  body: SatelliteBody;
}

const CLICKABLE_OPACITY = 0.6;
const SATELLITE_Y = 0.06;
const FRAME_RADIUS = 0.445;

/** Moldura de seis lados em volta do selo, com uma luz em cada canto. */
function createFrameParts(lightColor: Rgb): ColoredPart[] {
  const createHexagon = (radius: number, depth: number) =>
    rotated(new CylinderGeometry(radius, radius * 0.97, depth, 6), Math.PI / 2);
  const cornerLights = Array.from({ length: 6 }, (_, index) => {
    const angle = (index * Math.PI) / 3 + Math.PI / 2;
    return {
      geometry: placed(
        new SphereGeometry(0.017, 10, 8),
        Math.cos(angle) * 0.447,
        Math.sin(angle) * 0.447,
        -0.005,
      ),
      color: brighten(lightColor, 2.2),
    };
  });
  return [
    { geometry: placed(createHexagon(FRAME_RADIUS, 0.075), 0, 0, -0.045), color: stationColors.steel },
    { geometry: placed(createHexagon(0.415, 0.02), 0, 0, -0.004), color: stationColors.darkSteel },
    ...cornerLights,
  ];
}

/** Satélite que carrega o selo de uma certificação da AWS. */
export class CredentialStation extends OrbitalStation {
  private readonly satellite = new Group();
  private readonly badge: CredentialBadge;
  private readonly wings: readonly SolarWing[];
  private readonly roll: number;

  constructor(context: StationContext, placement: Matrix4, options: CredentialStationOptions) {
    super(context, placement);
    const { opacity } = this;
    const { badge, title, detail, color, body } = options;
    const materials = createSatelliteMaterials(context, opacity);
    this.roll = body.roll;
    this.badge = new CredentialBadge(context, opacity, {
      ...badge,
      shape: "hexagon",
      position: [0, 0, 0.012],
      size: [0.8, 0.8],
    });
    this.wings = ([-1, 1] as const).map(
      (side) => new SolarWing(context, opacity, materials.metal, { side, start: 0.47 }),
    );
    this.satellite.add(
      createMetalMesh([...body.metal, ...createFrameParts(color)], materials.metal),
      createMetalMesh(body.goldFoil, materials.goldFoil),
      ...this.wings.map(({ object }) => object),
      this.badge.object,
      ...createBeacons(context, opacity, [
        { position: [-1.09, 0.2, 0], color: [1, 0.35, 0.25] },
        { position: [1.09, 0.2, 0], color: [0.35, 1, 0.6] },
        { position: [0, 0.55, -0.2], color: [1, 0.75, 0.45] },
      ]),
    );
    this.object.add(
      createAchievementHalo(context, opacity, {
        position: [0, SATELLITE_Y, -0.02],
        size: 1.72,
        color,
      }),
      createGroundSignal(context, opacity, color),
      this.satellite,
      createLightDust(context, {
        motion: surroundingDust,
        count: context.isCompact ? 30 : 70,
        color,
        size: 7,
        opacity,
      }),
    );
    this.addLabel({ title, detail, position: [0, -0.6, 0.2], width: 0.92 });
  }

  override get detailTargets(): readonly DetailTarget[] {
    return this.opacity.value > CLICKABLE_OPACITY ? [this.badge.target] : [];
  }

  protected animate(frame: StationFrame): void {
    const { time, prefersReducedMotion } = frame;
    const sway = prefersReducedMotion ? 0 : 1;
    this.wings.forEach((wing) => wing.unfold(prefersReducedMotion ? 1 : this.opacity.value));
    this.satellite.rotation.set(
      (0.05 + Math.sin(time * 0.43) * 0.1) * sway,
      Math.sin(time * 0.31) * 0.36 * sway,
      this.roll + Math.sin(time * 0.27) * 0.05 * sway,
    );
    this.satellite.position.y = SATELLITE_Y + Math.sin(time * 0.55) * 0.014 * sway;
    this.badge.update(frame);
  }
}
