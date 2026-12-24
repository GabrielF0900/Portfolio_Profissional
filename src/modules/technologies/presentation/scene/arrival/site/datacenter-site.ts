import { CircleGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { mergeColoredGeometries } from "@/shared/three/merge-colored-geometries";
import type { StationContext } from "@/shared/three/station/station-context";
import { createBeaconMaterial } from "../beacon-material";
import { createDuskSolid } from "../dusk-solid";
import { createInstances, type Placement } from "../instanced-objects";
import coolingFanFragment from "../shaders/cooling-fan.frag.glsl";
import coolingFanVertex from "../shaders/cooling-fan.vert.glsl";
import drivingCarMotion from "../shaders/driving-car.chunk.glsl";
import { duskChunks } from "../shaders/dusk-chunks";
import steamFragment from "../shaders/steam.frag.glsl";
import steamVertex from "../shaders/steam.vert.glsl";
import swayingTreeMotion from "../shaders/swaying-tree.chunk.glsl";
import { BUILDING, createBuildingParts } from "./building-parts";
import { createCarParts, drivingCars, placeParkedCars } from "./cars";
import {
  createPowerParts,
  createRooftopParts,
  placeCoolingFans,
} from "./cooling-and-power-parts";
import { createFacadeLettering } from "./facade-lettering";
import { createFacadeWindows } from "./facade-windows";
import { createFenceParts, createGroundsParts, placeFence } from "./grounds-parts";
import { createTreeParts, placeTrees } from "./trees";

const TREE_SEED = 7;
const PARKING_SEED = 21;

/** Luzes vermelhas nos cantos do telhado. */
const roofBeacons: readonly Placement[] = [-1, 1].flatMap((side) =>
  [13.6, -45.6].map((z) => ({
    x: side * (BUILDING.halfWidth - 0.4),
    y: BUILDING.height + 0.8,
    z,
    scale: [1.4, 1.4, 1.4] as const,
  })),
);
const steamPlumes: readonly Placement[] = [-13, 4.4].flatMap((x) =>
  [6, -11, -28].map((z) => ({ x, y: BUILDING.height + 4.6, z })),
);

function createCoolingFans({ uniforms }: StationContext) {
  return createInstances(
    new CircleGeometry(1.14, 24).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms,
      vertexShader: coolingFanVertex,
      fragmentShader: duskChunks + coolingFanFragment,
    }),
    placeCoolingFans(),
  );
}

function createSteam({ uniforms }: StationContext) {
  const steam = createInstances(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: uniforms.uTime, uNoise: uniforms.uNoise },
      vertexShader: steamVertex,
      fragmentShader: steamFragment,
    }),
    steamPlumes,
  );
  steam.renderOrder = 4;
  return steam;
}

/** Prédio, refrigeração, energia, estacionamento, árvores e grade. */
export function createDatacenterSite(context: StationContext, displayFontFamily: string): Group {
  const solid = createDuskSolid(context);
  const carParts = createCarParts();
  const site = new Group();
  site.add(
    new Mesh(
      mergeColoredGeometries([
        ...createBuildingParts(),
        ...createRooftopParts(),
        ...createPowerParts(),
        ...createGroundsParts(),
      ]),
      solid,
    ),
    createFacadeWindows(context),
    createFacadeLettering(displayFontFamily),
    createInstances(mergeColoredGeometries(createFenceParts()), solid, placeFence()),
    createInstances(
      mergeColoredGeometries(createTreeParts()),
      createDuskSolid(context, swayingTreeMotion),
      placeTrees(createSeededRandom(TREE_SEED)),
    ),
    createInstances(
      mergeColoredGeometries(carParts),
      solid,
      placeParkedCars(createSeededRandom(PARKING_SEED)),
    ),
    createInstances(
      mergeColoredGeometries(carParts),
      createDuskSolid(context, drivingCarMotion),
      drivingCars,
    ),
    createCoolingFans(context),
    createSteam(context),
    createInstances(new PlaneGeometry(1, 1), createBeaconMaterial(context), roofBeacons),
  );
  return site;
}
