import { BoxGeometry, CylinderGeometry, SphereGeometry } from "three";
import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import { placed, rotated } from "@/shared/three/station/part-geometry";
import { stationColors } from "@/shared/three/station/station-colors";

const RADIUS = 0.43;
const CENTER_Y = 0.1;
const BEAM_Y = -0.4;
const BEAM_Z = -0.12;

function getCorner(centerX: number, index: number): { x: number; y: number } {
  const angle = (index * Math.PI) / 3 + Math.PI / 2;
  return { x: Math.cos(angle) * RADIUS + centerX, y: Math.sin(angle) * RADIUS + CENTER_Y };
}

/** Andaime de seis lados em volta de um selo em construção. */
export function createScaffoldingParts(centerX: number): ColoredPart[] {
  return Array.from({ length: 6 }, (_, index): ColoredPart[] => {
    const start = getCorner(centerX, index);
    const end = getCorner(centerX, index + 1);
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const rails = [-0.02, -0.16].map((z) => ({
      geometry: placed(
        rotated(new CylinderGeometry(0.007, 0.007, length, 6), 0, 0, angle - Math.PI / 2),
        (start.x + end.x) / 2,
        (start.y + end.y) / 2,
        z,
      ),
      color: stationColors.steel,
    }));
    return [
      ...rails,
      {
        geometry: placed(
          rotated(new CylinderGeometry(0.005, 0.005, 0.14, 6), Math.PI / 2),
          start.x,
          start.y,
          -0.09,
        ),
        color: stationColors.darkSteel,
      },
      {
        geometry: placed(new SphereGeometry(0.014, 8, 6), start.x, start.y, -0.02),
        color: stationColors.cyanLight,
      },
    ];
  }).flat();
}

/** Viga que segura os dois andaimes e os braços de solda. */
export function createBeamParts(): ColoredPart[] {
  const beam = rotated(new CylinderGeometry(0.018, 0.018, 1.9, 10), 0, 0, Math.PI / 2);
  const joints = Array.from({ length: 13 }, (_, index) => ({
    geometry: placed(new BoxGeometry(0.012, 0.05, 0.05), -0.9 + index * 0.15, BEAM_Y, BEAM_Z),
    color: index % 3 === 0 ? stationColors.windowLight : stationColors.darkSteel,
  }));
  return [{ geometry: placed(beam, 0, BEAM_Y, BEAM_Z), color: stationColors.steel }, ...joints];
}
