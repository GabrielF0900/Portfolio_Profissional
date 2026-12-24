import type { Rgb } from "@/shared/three/merge-colored-geometries";
import type { ArchitectureColor } from "../../../domain/project-architecture";

/** Cores das luzes: pedidos, molduras de rede e borda da plataforma. */
export const architectureColors: Readonly<Record<ArchitectureColor, Rgb>> = {
  cool: [0.35, 0.75, 1],
  warm: [1, 0.62, 0.28],
  green: [0.35, 1, 0.72],
  pink: [1, 0.42, 0.62],
};
