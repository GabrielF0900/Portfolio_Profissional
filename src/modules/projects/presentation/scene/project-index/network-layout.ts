import { Vector3 } from "three";

const RADIUS = 0.62;
/** Espalha os pontos por igual em volta da esfera. */
const GOLDEN_ANGLE = 2.39996;
const LINKS_PER_NODE = 3;

export type NetworkLink = readonly [from: number, to: number];

export function createNodePositions(count: number): Vector3[] {
  return Array.from({ length: count }, (_, index) => {
    const height = 1 - ((index + 0.5) / count) * 2;
    const width = Math.sqrt(1 - height * height);
    const angle = index * GOLDEN_ANGLE;
    return new Vector3(Math.cos(angle) * width, height, Math.sin(angle) * width).multiplyScalar(
      RADIUS,
    );
  });
}

/** Liga cada ponto aos três mais próximos, sem repetir ligações. */
export function createNetworkLinks(positions: readonly Vector3[]): NetworkLink[] {
  const links = new Map<string, NetworkLink>();
  positions.forEach((position, index) => {
    positions
      .map((other, otherIndex) => ({ otherIndex, distance: position.distanceTo(other) }))
      .sort((first, second) => first.distance - second.distance)
      .slice(1, LINKS_PER_NODE + 1)
      .forEach(({ otherIndex }) => {
        const link: NetworkLink = [Math.min(index, otherIndex), Math.max(index, otherIndex)];
        links.set(link.join(), link);
      });
  });
  return [...links.values()];
}
