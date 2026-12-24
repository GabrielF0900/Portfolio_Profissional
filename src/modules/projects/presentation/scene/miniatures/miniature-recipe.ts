import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import type { SolidMesh } from "@/shared/three/station/metal";
import type { Point3 } from "@/shared/three/station/solid-shapes";

/** Move as partes da miniatura. `time` conta os segundos desde que ela apareceu. */
export type MiniatureAnimation = (time: number, deltaSeconds: number) => void;

/** Junta as peças em uma parte que se move sozinha e a coloca na miniatura. */
export type AddMiniaturePart = (parts: readonly ColoredPart[], at?: Point3) => SolidMesh;

/**
 * Monta uma cena pequena que mostra o que o projeto faz.
 * Cabe em um raio de 1, com y para cima e z para a câmera.
 */
export type MiniatureRecipe = (addPart: AddMiniaturePart) => MiniatureAnimation;
