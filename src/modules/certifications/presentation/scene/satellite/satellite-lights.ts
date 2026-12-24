import type { IUniform } from "three";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import type { StationContext } from "@/shared/three/station/station-context";
import achievementHalo from "./shaders/achievement-halo.chunk.glsl";
import beacon from "./shaders/beacon.chunk.glsl";
import groundSignal from "./shaders/ground-signal.chunk.glsl";

type Point3 = readonly [x: number, y: number, z: number];

/** Halo de conquista, com raios e dois anéis em movimento, atrás de um selo. */
export function createAchievementHalo(
  context: StationContext,
  opacity: IUniform<number>,
  { position, size, color }: { position: Point3; size: number; color: Rgb },
): LightPlane {
  const halo = createLightPlane(context, {
    shape: achievementHalo,
    color,
    size: [size, size],
    opacity,
    renderOrder: 3.3,
  });
  halo.position.set(...position);
  return halo;
}

/** Feixe de sinal que desce do satélite para o planeta. */
export function createGroundSignal(
  context: StationContext,
  opacity: IUniform<number>,
  color: Rgb,
): LightPlane {
  const signal = createLightPlane(context, {
    shape: groundSignal,
    color,
    size: [0.9, 1.5],
    opacity,
    renderOrder: 3.2,
  });
  signal.position.set(0, -1.02, -0.25);
  return signal;
}

/** Luzes de navegação, que piscam uma depois da outra. */
export function createBeacons(
  context: StationContext,
  opacity: IUniform<number>,
  beacons: readonly { position: Point3; color: Rgb }[],
): LightPlane[] {
  return beacons.map(({ position, color }, index) => {
    const light = createLightPlane(context, {
      shape: beacon,
      color,
      size: [0.16, 0.16],
      opacity,
      renderOrder: 6,
    });
    light.material.uniforms.uPulse.value = index * 1.7;
    light.position.set(...position);
    return light;
  });
}
