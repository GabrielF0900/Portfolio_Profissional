import type { BufferGeometry } from "three";
import { createGeometry } from "@/shared/three/create-geometry";

/** Os 70 guias da Rumo, divididos entre as seis áreas. */
const guidesPerArea = [12, 12, 12, 12, 11, 11];
const GUIDE_COUNT = guidesPerArea.reduce((total, count) => total + count, 0);
const GUIDES_PER_ROW = 4;
const ROW_COUNT = 3;
const AREA_ANGLE = Math.PI / 3;

/** Uma luz por guia, em três fileiras dentro da sua área da bússola. */
export function createGuideLightsGeometry(): BufferGeometry {
  const positions: number[] = [];
  /* ordem em que a luz acende e a área a que ela pertence */
  const guides: number[] = [];

  guidesPerArea.forEach((guideCount, area) => {
    for (let index = 0; index < guideCount; index++) {
      const row = Math.floor(index / GUIDES_PER_ROW);
      const lastRowCount = guideCount - GUIDES_PER_ROW * (ROW_COUNT - 1);
      const rowCount = row < ROW_COUNT - 1 ? GUIDES_PER_ROW : lastRowCount;
      const radius = 0.285 + row * 0.115;
      const angle =
        area * AREA_ANGLE +
        Math.PI / 6 +
        AREA_ANGLE * (((index % GUIDES_PER_ROW) + 0.5) / rowCount) * 0.86 +
        AREA_ANGLE * 0.07;
      positions.push(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.025);
      guides.push(guides.length / 2 / GUIDE_COUNT, area);
    }
  });
  return createGeometry({ position: [positions, 3], aGuide: [guides, 2] });
}
