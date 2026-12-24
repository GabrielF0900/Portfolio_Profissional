import { CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { lerp } from "@/shared/math/interpolation";
import type { ColoredPart, Rgb } from "@/shared/three/merge-colored-geometries";

export const TOWER_X = 1.05;

const BLACK: Rgb = [0.045, 0.05, 0.065];
const WHITE: Rgb = [0.92, 0.91, 0.88];
const BASE_HEIGHT = 1.75;
const TOP_HEIGHT = 7.3;
const BANDS = 7;
const RAILING_POSTS = 14;
const LANTERN_BARS = 8;

function placeOnTower(geometry: BufferGeometry, y: number, x = 0, z = 0): BufferGeometry {
  return geometry.translate(TOWER_X + x, y, z);
}

function getTowerRadius(height: number): number {
  return lerp(0.86, 0.5, (height - BASE_HEIGHT) / (TOP_HEIGHT - BASE_HEIGHT));
}

/** Torre em faixas pretas e brancas, como a do farol de verdade. */
function createBands(): ColoredPart[] {
  return Array.from({ length: BANDS }, (_, i): ColoredPart => {
    const bottom = lerp(BASE_HEIGHT, TOP_HEIGHT, i / BANDS);
    const top = lerp(BASE_HEIGHT, TOP_HEIGHT, (i + 1) / BANDS);
    const band = new CylinderGeometry(
      getTowerRadius(top),
      getTowerRadius(bottom),
      top - bottom,
      28,
      1,
      true,
    );
    return { geometry: placeOnTower(band, (bottom + top) / 2), color: i % 2 ? BLACK : WHITE };
  });
}

/** Peças finas distribuídas em círculo, como as grades. */
function createPosts(count: number, radius: number, thickness: number, height: number, y: number) {
  return Array.from({ length: count }, (_, i): ColoredPart => {
    const angle = (i / count) * 2 * Math.PI;
    const post = new CylinderGeometry(thickness, thickness, height, 4);
    return {
      geometry: placeOnTower(post, y, Math.cos(angle) * radius, Math.sin(angle) * radius),
      color: BLACK,
    };
  });
}

function createLanternRoom(): ColoredPart[] {
  const handrail = new TorusGeometry(0.75, 0.018, 6, 36).rotateX(Math.PI / 2);
  const roof = new SphereGeometry(0.45, 18, 8, 0, 2 * Math.PI, 0, Math.PI / 2);
  return [
    { geometry: placeOnTower(new CylinderGeometry(0.78, 0.55, 0.26, 28), 7.4), color: [0.9, 0.89, 0.86] },
    { geometry: placeOnTower(new CylinderGeometry(0.8, 0.8, 0.05, 28), 7.55), color: BLACK },
    ...createPosts(RAILING_POSTS, 0.75, 0.014, 0.36, 7.74),
    { geometry: placeOnTower(handrail, 7.92), color: BLACK },
    { geometry: placeOnTower(new CylinderGeometry(0.4, 0.4, 0.22, 18), 7.68), color: [0.85, 0.84, 0.8] },
    { geometry: placeOnTower(roof, 8.78), color: [0.1, 0.11, 0.13] },
    { geometry: placeOnTower(new CylinderGeometry(0.02, 0.03, 0.55, 6), 9.4), color: BLACK },
    ...createPosts(LANTERN_BARS, 0.4, 0.018, 1, 8.29),
  ];
}

export function createTowerParts(): ColoredPart[] {
  return [...createBands(), ...createLanternRoom()];
}
