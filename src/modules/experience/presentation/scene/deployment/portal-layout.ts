import type { Rgb } from "@/shared/three/merge-colored-geometries";

/** Etapas da entrega, na ordem em que o pacote passa. */
export const portals = [
  { x: -0.84, title: "Código", detail: "Desenvolvimento", color: [0.45, 0.72, 1] },
  { x: -0.28, title: "Build", detail: "GitHub Actions", color: [0.62, 0.5, 1] },
  { x: 0.28, title: "Pacote", detail: "Docker", color: [0.25, 0.92, 0.95] },
  { x: 0.84, title: "Deploy", detail: "Padronizado", color: [1, 0.66, 0.34] },
] as const satisfies readonly { x: number; title: string; detail: string; color: Rgb }[];

export const PORTAL_HEIGHT = 0.08;
/** Os portais ficam quase de lado, para o pacote ser visto atravessando. */
export const PORTAL_TURN = Math.PI / 2 - 0.55;
