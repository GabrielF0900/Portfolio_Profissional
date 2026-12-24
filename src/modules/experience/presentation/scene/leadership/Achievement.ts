import type { Object3D } from "three";
import type { StationFrame } from "@/shared/three/station/OrbitalStation";

/** Figura de uma conquista da equipe, sobre o seu pedestal. */
export interface Achievement {
  readonly object: Object3D;
  update: (frame: StationFrame) => void;
}
