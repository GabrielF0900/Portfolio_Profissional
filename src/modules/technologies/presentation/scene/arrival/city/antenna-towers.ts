import { CylinderGeometry, Group, Matrix4, Mesh, PlaneGeometry } from "three";
import { mergeColoredGeometries, type ColoredPart, type Rgb } from "@/shared/three/merge-colored-geometries";
import type { StationContext } from "@/shared/three/station/station-context";
import { createBox } from "../../box-geometry";
import { createBeaconMaterial } from "../beacon-material";
import { createDuskSolid } from "../dusk-solid";
import { createInstances } from "../instanced-objects";

const LEG: Rgb = [0.62, 0.24, 0.2];
const BRACE: Rgb = [0.6, 0.32, 0.28];
const LEG_LEAN = 0.022;
const LEG_DISTANCE = 4.6;
const BRACE_SPACING = 17;

interface AntennaTower {
  x: number;
  z: number;
  height: number;
  /** Defasagem da luz vermelha do topo. */
  seed: number;
}

/** Antenas no horizonte, como as da avenida Paulista. */
const towers: readonly AntennaTower[] = [
  { x: -150, z: -380, height: 210, seed: 0 },
  { x: 95, z: -430, height: 185, seed: 0.4 },
  { x: -20, z: -520, height: 230, seed: 0.7 },
];

function createTowerParts({ x, z, height }: AntennaTower): ColoredPart[] {
  const parts: ColoredPart[] = [0, 1, 2, 3].map((leg) => {
    const angle = (leg * Math.PI) / 2 + Math.PI / 4;
    const lean = new Matrix4()
      .makeRotationZ(LEG_LEAN * Math.cos(angle))
      .multiply(new Matrix4().makeRotationX(-LEG_LEAN * Math.sin(angle)));
    const geometry = new CylinderGeometry(0.5, 0.9, height, 4)
      .translate(0, height / 2, 0)
      .applyMatrix4(lean)
      .translate(x + Math.cos(angle) * LEG_DISTANCE, 0, z + Math.sin(angle) * LEG_DISTANCE);
    return { geometry, color: LEG };
  });
  for (let y = 20; y < height; y += BRACE_SPACING) {
    const width = 9.5 * (1 - (y / height) * 0.75);
    parts.push({ geometry: createBox(width, 0.7, width, x, y, z), color: BRACE });
  }
  return parts;
}

export function createAntennaTowers(context: StationContext): Group {
  const group = new Group();
  group.add(
    new Mesh(mergeColoredGeometries(towers.flatMap(createTowerParts)), createDuskSolid(context)),
    createInstances(
      new PlaneGeometry(1, 1),
      createBeaconMaterial(context),
      towers.map(({ x, z, height, seed }) => ({ x, y: height + 2, z, seed, scale: [9, 9, 9] })),
    ),
  );
  return group;
}
